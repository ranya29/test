import os
import sys
import joblib
import pandas as pd

# Ajoute le dossier parent au chemin système (sys.path)
# Cela permet d'importer des modules situés dans le répertoire parent, comme 'db'
sys.path.append(
    os.path.dirname(
        os.path.dirname(__file__)
    )
)

from db import get_connection

# Chemin vers le fichier contenant le modèle d'apprentissage automatique entraîné (format pickle)
MODEL_PATH = "prediction/model.pkl"


def load_model():
    """
    Charge le modèle de machine learning sauvegardé.
    """
    # Vérifie si le fichier du modèle existe au chemin spécifié
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError("Le modèle prediction/model.pkl est introuvable.")

    # Utilise joblib pour charger et retourner le modèle en mémoire
    return joblib.load(MODEL_PATH)


def get_command_features(reference_commande):
    """
    Récupère les données (features) d'une commande spécifique depuis la base de données
    en utilisant sa référence.
    """
    # Établit une connexion à la base de données
    conn = get_connection()

    # Requête SQL pour extraire les informations de la commande (dim_commande)
    # et les agréger avec les jalons de suivi (fact_stock_jalon_commande)
    query = """
    SELECT
        c.commande_key,
        c.reference_commande,
        c.qte_planifiee_source,  -- Quantité initiale planifiée
        c.ligne_soldee,          -- Indique si la ligne de commande est terminée

        -- Fonctions d'agrégation (SUM, AVG) avec ISNULL pour remplacer les valeurs nulles par 0
        ISNULL(SUM(s.reste_jalon), 0) AS total_reste_jalon,           -- Total restant à traiter sur les jalons
        ISNULL(AVG(s.duree_jalon_heures), 0) AS duree_jalon_moyenne,  -- Durée moyenne passée sur les jalons
        ISNULL(SUM(s.nb_mouvements_jalon), 0) AS total_mouvements_jalon, -- Nombre total de mouvements enregistrés
        ISNULL(SUM(s.qte_entree_totale_jalon), 0) AS total_qte_entree,   -- Quantité totale entrée dans les jalons
        ISNULL(SUM(s.qte_sortie_totale_jalon), 0) AS total_qte_sortie    -- Quantité totale sortie des jalons

    FROM dim_commande c

    -- Jointure avec la table des jalons de commande
    LEFT JOIN fact_stock_jalon_commande s
        ON c.commande_key = s.commande_key

    -- Filtre pour ne récupérer que la commande demandée
    WHERE c.reference_commande = ?

    -- Groupement pour appliquer les fonctions d'agrégation (SUM, AVG)
    GROUP BY
        c.commande_key,
        c.reference_commande,
        c.qte_planifiee_source,
        c.ligne_soldee
    """

    # Exécute la requête SQL avec la référence de la commande comme paramètre (?)
    # et stocke le résultat dans un DataFrame Pandas
    df = pd.read_sql(query, conn, params=[reference_commande])
    
    # Ferme la connexion à la base de données
    conn.close()

    return df


def predict_command_delay(reference_commande):
    """
    Prédit s'il y aura un retard pour une commande donnée et calcule le niveau de risque.
    """
    # 1. Charge le dictionnaire contenant le modèle et la liste de ses features
    model_data = load_model()
    model = model_data["model"]         # Le modèle de prédiction lui-même
    features = model_data["features"]   # La liste exacte des colonnes attendues par le modèle

    # 2. Récupère les données réelles de la commande depuis la base de données
    df = get_command_features(reference_commande)

    # Si le DataFrame est vide, la commande n'existe pas
    if df.empty:
        return {
            "error": "Commande introuvable",
            "reference_commande": reference_commande
        }

    # 3. Préparation des données (Feature Engineering)
    # Remplace toutes les valeurs manquantes (NaN) par 0
    df= df.fillna(0)
    
    # Calcule un ratio entre ce qui est sorti et ce qui est entré.
    # Le .replace(0, 1) évite la division par zéro (si total_qte_entree est 0, on divise par 1)
    df["ratio_sortie_entree"] = (
        df["total_qte_sortie"] /
        df["total_qte_entree"].replace(0, 1)
        )

    # Calcule un ratio entre ce qui reste à faire et la quantité initialement planifiée.
    # Évite également la division par zéro.
    df["ratio_reste_planifie"] = (
        df["total_reste_jalon"] /
        df["qte_planifiee_source"].replace(0, 1)
    )
    
    # Sélectionne uniquement les colonnes (features) dont le modèle a besoin pour faire la prédiction
    X = df[features]

    # 4. Faire la prédiction
    # .predict() renvoie 0 (pas de retard) ou 1 (retard). On prend le premier élément [0].
    prediction = int(model.predict(X)[0])
    
    # .predict_proba() renvoie les probabilités pour chaque classe (ex: [0.3, 0.7]).
    # [0][1] permet de récupérer la probabilité d'avoir la classe 1 (retard).
    probability = float(model.predict_proba(X)[0][1])

    # 5. Définition du niveau de risque en fonction de la probabilité
    if probability >= 0.7:
        risk_level = "élevé"
    elif probability >= 0.4:
        risk_level = "moyen"
    else:
        risk_level = "faible"

    # Convertit la première ligne du DataFrame en dictionnaire pour renvoyer les statistiques
    row = df.iloc[0].to_dict()

    # 6. Retourne le résultat final de la prédiction et les données qui ont servi
    return {
        "reference_commande": reference_commande,
        "prediction_retard": prediction,
        "probabilite_retard": round(probability, 3), # Arrondi à 3 chiffres après la virgule
        "niveau_risque": risk_level,
        "features": {
            "qte_planifiee_source": row.get("qte_planifiee_source"),
            "ligne_soldee": row.get("ligne_soldee"),
            "total_reste_jalon": row.get("total_reste_jalon"),
            "duree_jalon_moyenne": row.get("duree_jalon_moyenne"),
            "total_mouvements_jalon": row.get("total_mouvements_jalon"),
            "total_qte_entree": row.get("total_qte_entree"),
            "total_qte_sortie": row.get("total_qte_sortie"),
        }
    }

def get_prediction_benchmarks():
        """
        Calcule les valeurs de référence (le 75e centile) pour différents indicateurs
        sur l'ensemble des commandes, afin d'avoir des points de comparaison.
        """
        conn = get_connection()
        
        # Requête pour récupérer toutes les lignes où il y a de l'activité ou des restes
        query = """
        SELECT
            reste_jalon,
            duree_jalon_heures,
            nb_mouvements_jalon
        FROM fact_stock_jalon_commande
        WHERE reste_jalon > 0
            OR duree_jalon_heures > 0
            OR nb_mouvements_jalon > 0
        """

        df = pd.read_sql(query, conn)
        conn.close()

        # Si aucune donnée n'est trouvée, on renvoie des zéros
        if df.empty:
            return {
                "reste_p75": 0,
                "duree_p75": 0,
                "mouvements_p75": 0
            }

        # Calcule le quantile à 75% (le 75e centile).
        # Cela signifie que 75% des valeurs sont inférieures à ce chiffre.
        # C'est souvent utilisé pour détecter des valeurs anormalement hautes.
        return {
            "reste_p75": float(df["reste_jalon"].fillna(0).quantile(0.75)),
            "duree_p75": float(df["duree_jalon_heures"].fillna(0).quantile(0.75)),
            "mouvements_p75": float(df["nb_mouvements_jalon"].fillna(0).quantile(0.75))
        }

def analyze_jalon_blockage(reference_commande):
        """
        Analyse en détail les jalons d'une commande pour identifier ceux qui bloquent
        (trop de temps passé, quantités incohérentes, etc.).
        """
        conn = get_connection()

        # Requête pour récupérer le détail de chaque jalon par où est passée la commande,
        # trié du plus long au plus court (ORDER BY s.duree_jalon_heures DESC)
        query = """
        SELECT
            c.reference_commande,
            j.nom_jalon,
            s.reste_jalon,
            s.duree_jalon_heures,
            s.nb_mouvements_jalon,
            s.qte_entree_totale_jalon,
            s.qte_sortie_totale_jalon
        FROM fact_stock_jalon_commande s
        JOIN dim_commande c
            ON s.commande_key = c.commande_key
        JOIN dim_jalon j
            ON s.jalon_key = j.jalon_key
        WHERE c.reference_commande = ?
        ORDER BY s.duree_jalon_heures DESC
        """

        df = pd.read_sql(query, conn, params=[reference_commande])
        conn.close()

        if df.empty:
            return {
                "error": "Aucun jalon trouvé pour cette commande."
            }

        results = []

        # Parcours chaque jalon (chaque ligne du résultat)
        for _, row in df.iterrows():
            score = 0
            reasons = []

            # Règle 1 : Il reste encore des choses à traiter sur ce jalon
            if row["reste_jalon"] and row["reste_jalon"] > 0:
                score += 1
                reasons.append("reste jalon positif")

            # Règle 2 : Le temps passé sur le jalon est très élevé (> 100 heures)
            if row["duree_jalon_heures"] and row["duree_jalon_heures"] > 100:
                score += 1
                reasons.append("durée jalon élevée")

            # Règle 3 : Incohérence (moins de quantité sortie que de quantité entrée)
            # ce qui indique un potentiel blocage de la marchandise à cette étape
            if row["qte_sortie_totale_jalon"] < row["qte_entree_totale_jalon"]:
                score += 1
                reasons.append("quantité sortie inférieure à quantité entrée")

            # Calcule le niveau de blocage en fonction du score accumulé
            if score >= 3:
                niveau = "élevé"
            elif score == 2:
                niveau = "moyen"
            else:
                niveau = "faible"

            # Ajoute le résultat de l'analyse pour ce jalon à la liste
            results.append({
                "nom_jalon": row["nom_jalon"],
                "niveau_blocage": niveau,
                "reste_jalon": row["reste_jalon"],
                "duree_jalon_heures": row["duree_jalon_heures"],
                "raisons": reasons
            })

        # Retourne l'analyse complète de tous les jalons de la commande
        return {
            "reference_commande": reference_commande,
            "jalons": results
        }