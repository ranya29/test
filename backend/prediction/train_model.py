#On va prédire les retards des commandes 
#On va utiliser le model RandomForestClassifier
#On va utiliser la base de données MIC_DWH  


import sys
import os

sys.path.append(
    os.path.dirname(
        os.path.dirname(__file__)
    )
)
import joblib
import pandas as pd

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report

from db import get_connection

MODEL_PATH = "prediction/model.pkl"


#load_trainig_data récupère les données depuis la base SQL Server.
def load_training_data():
    conn = get_connection()

    query = """
    SELECT
        c.commande_key,
        c.reference_commande,
        c.qte_planifiee_source,
        c.ligne_soldee,
        c.date_export_prevue,
        c.date_export,

        ISNULL(SUM(s.reste_jalon), 0) AS total_reste_jalon,
        ISNULL(AVG(s.duree_jalon_heures), 0) AS duree_jalon_moyenne,
        ISNULL(SUM(s.nb_mouvements_jalon), 0) AS total_mouvements_jalon,
        ISNULL(SUM(s.qte_entree_totale_jalon), 0) AS total_qte_entree,
        ISNULL(SUM(s.qte_sortie_totale_jalon), 0) AS total_qte_sortie

    FROM dim_commande c

    LEFT JOIN fact_stock_jalon_commande s
        ON c.commande_key = s.commande_key

    WHERE c.date_export IS NOT NULL
      AND c.date_export_prevue IS NOT NULL

    GROUP BY
        c.commande_key,
        c.reference_commande,
        c.qte_planifiee_source,
        c.ligne_soldee,
        c.date_export_prevue,
        c.date_export
    """

    df = pd.read_sql(query, conn)
    conn.close()

    return df

#Construction de la variable cible df
def prepare_dataset(df):
    #les dates sont converties au format datetime
    df["date_export"] = pd.to_datetime(df["date_export"])
    df["date_export_prevue"] = pd.to_datetime(df["date_export_prevue"])

    #retard est la variable cible  :Puis la variable à prédire est créée :
    df["retard"] = (
        df["date_export"] > df["date_export_prevue"]
    ).astype(int)

    df["jours_ecart_export"] = (
        df["date_export"] - df["date_export_prevue"]
    ).dt.days
    
    #création des variables explicatives
    base_features = [
        "qte_planifiee_source",
        "ligne_soldee",
        "total_reste_jalon",
        "duree_jalon_moyenne",
        "total_mouvements_jalon",
        "total_qte_entree",
        "total_qte_sortie",
    ]

    df[base_features] = df[base_features].fillna(0)
    #proche de 1 → flux normal
    #faible → production potentiellement bloquée
    df["ratio_sortie_entree"] = (
        df["total_qte_sortie"] /
        df["total_qte_entree"].replace(0, 1)
    )
    #faible → commande presque terminée
    #élevé → beaucoup de travail restant
    df["ratio_reste_planifie"] = (
        df["total_reste_jalon"] /
        df["qte_planifiee_source"].replace(0, 1)
    )

    features = base_features + [
        "ratio_sortie_entree",
        "ratio_reste_planifie",
    ]

    X = df[features]
    y = df["retard"]

    return X, y, features
def train():
    print("Chargement des données...")
    df = load_training_data()

    print(f"Lignes chargées: {len(df)}")

    if df.empty:
        print("Aucune donnée disponible pour entraîner le modèle.")
        return

    X, y, features = prepare_dataset(df)

    if y.nunique() < 2:
        print("Impossible d'entraîner: une seule classe trouvée dans la target.")
        print(y.value_counts())
        return

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2, #80 % pour l'entraînement & 20 % pour l'évaluation
        random_state=42,
        stratify=y
    )
#Une Random Forest est un ensemble d'arbres de décision.
    model = RandomForestClassifier(
        n_estimators=150, # Le modèle construit : 150 arbres de décision Puis vote pour la classe finale.
        random_state=42,
        class_weight="balanced"
    )

    print("Entraînement du modèle...")
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)

    print("Accuracy:", accuracy_score(y_test, y_pred))
    print(classification_report(y_test, y_pred))

    os.makedirs("prediction", exist_ok=True)

    joblib.dump(
        {
            "model": model,
            "features": features
        },
        MODEL_PATH
    )

    print(f"Modèle sauvegardé dans {MODEL_PATH}")


if __name__ == "__main__":
    train()