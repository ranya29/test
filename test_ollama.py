import urllib.request
import json
import re

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "qwen2.5:3b"

DWH_SCHEMA = """
Base de données : MIC_DWH (SQL Server)

Tables & Colonnes :

1. dim_client (Dimension Client)
- client_key (int, clé primaire)
- reference_client (varchar)
- nom_client (varchar)
- code_client (varchar)

2. dim_commande (Dimension Commande)
- commande_key (int, clé primaire)
- reference_commande (varchar)
- reference_client (varchar)
- qte_planifiee_source (int)
- ligne_soldee (int: 0 = non soldée, 1 = soldée)
- date_export_prevue (datetime)
- date_export (datetime)
- code_standard (varchar)
- semaine_export_prevue (varchar)
- semaine_export (varchar)

3. dim_date (Dimension Date)
- date_key (int, clé primaire)
...
"""

prompt = f"""Tu es un générateur de requêtes SQL Server pour un Data Warehouse industriel et textile.
Tu dois répondre uniquement avec une requête SQL SELECT valide pour SQL Server (T-SQL).

Consignes :
1. Renvoie UNIQUEMENT la requête SQL. Aucun texte d'explication, aucun markdown (pas de ```sql), pas de commentaire.
2. La requête doit impérativement commencer par SELECT.
3. Utilise uniquement les tables et colonnes définies dans le schéma ci-dessous.
4. Effectue les jointures nécessaires (ex: joindre fact_defauts avec dim_defaut sur defaut_key, ou fact_stock_jalon_commande avec dim_client sur client_key).
5. Ne pas utiliser LIMIT, utilise TOP (ex: SELECT TOP 10 ...).
6. Nomme clairement les colonnes de résultat avec des alias simples (ex: SELECT nom_client, SUM(qte_defaut) AS total_defauts).

Schéma :
{DWH_SCHEMA}

Contexte métier :


Question utilisateur : Compare les commandes par client
"""

data = json.dumps({
    "model": MODEL_NAME,
    "prompt": prompt,
    "stream": False,
    "options": {
        "temperature": 0.02,
        "top_p": 0.5,
        "num_predict": 512,
        "repeat_penalty": 1.15,
    }
}).encode("utf-8")

req = urllib.request.Request(OLLAMA_URL, data=data, headers={"Content-Type": "application/json"})
response = urllib.request.urlopen(req)
result = json.loads(response.read().decode("utf-8"))

sql = result["response"]
print("OLLAMA OUTPUT:")
print("---")
print(sql)
print("---")
