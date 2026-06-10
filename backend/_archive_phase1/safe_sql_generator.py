import re
import requests
import sqlparse

from sql.query_runner import run_query


OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "qwen2.5:3b"


ALLOWED_TABLES = [
    "dim_client",
    "dim_commande",
    "dim_date",
    "dim_jalon",
    "dim_atelier",
    "dim_defaut",
    "dim_operateur",
    "fact_defauts",
    "fact_mouvement_wip",
    "fact_reception",
    "fact_stock_jalon_commande",
]

FORBIDDEN_WORDS = [
    "delete",
    "update",
    "insert",
    "drop",
    "alter",
    "create",
    "truncate",
    "merge",
    "exec",
    "execute",
]


SCHEMA_CONTEXT = """
Base SQL Server: MIC_DWH

Tables disponibles:

dim_client(client_key, reference_client, nom_client, code_client)
dim_commande(commande_key, reference_commande, reference_client, qte_planifiee_source, ligne_soldee, date_export_prevue, date_export, code_standard, semaine_export_prevue, semaine_export)
dim_date(date_key, date_complete, annee, mois, jour, semaine, trimestre)
dim_jalon(jalon_key, code_jalon, nom_jalon)
dim_atelier(atelier_key, nom_atelier)
dim_defaut(defaut_key, nom_defaut, categorie_defaut, type_ligne_vente)
dim_operateur(operateur_key, matricule)

fact_defauts(defaut_fact_key, client_key, date_key, defaut_key, atelier_key, qte_defaut)
fact_mouvement_wip(mouvement_key, commande_key, client_key, jalon_key, jalon_lie_key, date_key, qte_entree, qte_sortie, qte_encours)
fact_reception(reception_key, operateur_key, client_key, date_key, qte_reception, nb_receptions)
fact_stock_jalon_commande(stock_jalon_key, commande_key, client_key, jalon_key, date_key, qte_entree_totale_jalon, qte_sortie_totale_jalon, reste_jalon, nb_mouvements_jalon, duree_jalon_heures)

Règles métier:
- fact_reception est par client, pas par commande.
- reste_jalon négatif = flux mutualisé possible, pas anomalie.
- 705-Stock Lavage est le stock final de la phase lavage.
- date_export > date_export_prevue = export en retard.
- date_export < date_export_prevue = export en avance.
- SQL Server uniquement.
- Utiliser TOP, jamais LIMIT.
- Utiliser uniquement les alias déclarés.
- Pour réception opérateur : FROM fact_reception f JOIN dim_operateur o ON f.operateur_key = o.operateur_key.
- qte_encours peut être surcompté si on le somme directement.
"""


def generate_sql(question):
    prompt = f"""
Tu es un générateur SQL Server sécurisé.

Objectif:
Transformer la question utilisateur en UNE requête SQL SELECT uniquement.

Question:
{question}

Schéma:
{SCHEMA_CONTEXT}

Règles SQL obligatoires:
- Générer uniquement SELECT.
- Ne jamais générer DELETE, UPDATE, INSERT, DROP, ALTER, CREATE, TRUNCATE.
- Ne jamais utiliser EXEC.
- Toujours utiliser TOP 50 sauf si la question demande un agrégat COUNT ou SUM.
- Utiliser uniquement les tables et colonnes listées.
- Pour chercher un client, utiliser:
  LOWER(c.nom_client) LIKE LOWER('%...%')
  OR LOWER(c.code_client) LIKE LOWER('%...%')
- Pour réception par client, utiliser fact_reception JOIN dim_client.
- Répondre uniquement avec la requête SQL, sans explication.

SQL:
"""

    response = requests.post(
        OLLAMA_URL,
        json={
            "model": MODEL_NAME,
            "prompt": prompt,
            "stream": False,
            "options": {
                "temperature": 0.0,
                "top_p": 0.3,
                "num_predict": 300
            }
        },
        timeout=120
    )

    response.raise_for_status()
    sql = response.json()["response"].strip()

    sql = sql.replace("```sql", "").replace("```", "").strip()

    return sql


def validate_sql(sql):
    sql_lower = sql.lower().strip()

    if not sql_lower.startswith("select"):
        raise ValueError("Requête refusée: seule une requête SELECT est autorisée.")

    for word in FORBIDDEN_WORDS:
        if re.search(rf"\b{word}\b", sql_lower):
            raise ValueError(f"Requête refusée: mot interdit détecté: {word}")

    parsed = sqlparse.parse(sql)

    if not parsed:
        raise ValueError("Requête SQL invalide.")

    if ";" in sql_lower[:-1]:
        raise ValueError("Requête refusée: plusieurs instructions SQL détectées.")

    return True


def run_safe_text_to_sql(question):
    sql = generate_sql(question)
    validate_sql(sql)

    result = run_query(sql)

    return {
        "sql": sql,
        "data": result
    }