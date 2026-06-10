import re
import requests
from db import get_connection
from rag.retriever import retrieve_context
from llm.client import stream_ollama

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "qwen2.5:3b"


def clean_sql(sql_query):
    sql_query = sql_query.strip()

    sql_query = sql_query.replace("```sql", "")
    sql_query = sql_query.replace("```", "")
    sql_query = sql_query.strip()

    upper_sql = sql_query.upper()
    if "SELECT" in upper_sql:
        index = upper_sql.find("SELECT")
        sql_query = sql_query[index:]

    sql_query = sql_query.replace("dim_defauts", "dim_defaut")
    sql_query = sql_query.replace("fact_defautss", "fact_defauts")
    sql_query = sql_query.replace("fact_defaut ", "fact_defauts ")
    sql_query = sql_query.replace("fact_defaut\n", "fact_defauts\n")

    # Convertir LIMIT N en TOP N pour SQL Server
    match = re.search(r"LIMIT\s+(\d+)", sql_query, re.IGNORECASE)
    if match:
        limit_value = match.group(1)

        sql_query = re.sub(
            r"SELECT",
            f"SELECT TOP {limit_value}",
            sql_query,
            count=1,
            flags=re.IGNORECASE
        )

        sql_query = re.sub(
            r"LIMIT\s+\d+;?",
            "",
            sql_query,
            flags=re.IGNORECASE
        )

    return sql_query.strip()


def is_safe_sql(sql_query):
    forbidden = ["DELETE", "UPDATE", "INSERT", "DROP", "ALTER", "CREATE", "TRUNCATE"]
    sql_upper = sql_query.upper()

    if not sql_upper.startswith("SELECT"):
        return False

    for word in forbidden:
        if word in sql_upper:
            return False

    return True


def get_database_schema(cursor):
    cursor.execute("""
        SELECT 
            TABLE_NAME,
            COLUMN_NAME,
            DATA_TYPE
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_NAME IN (
            'fact_defauts',
            'dim_defaut',
            'dim_atelier',
            'fact_mouvement_wip',
            'fact_stock_jalon_commande',
            'fact_reception',
            'dim_commande',
            'dim_client',
            'dim_jalon',
            'dim_date',
            'dim_operateur'
        )
        ORDER BY TABLE_NAME, ORDINAL_POSITION
    """)

    rows = cursor.fetchall()

    schema_lines = []
    for table, column, data_type in rows:
        schema_lines.append(f"{table}.{column} ({data_type})")

    return "\n".join(schema_lines)


def generate_sql(question, schema, rag_context):
    prompt = f"""
Tu es un générateur SQL Server.

IMPORTANT:
- Retourne uniquement une requête SQL Server valide
- Aucun texte
- Aucun commentaire
- Aucun markdown
- Pas de ```sql
- Commence directement par SELECT
- Utilise uniquement les tables et colonnes du schema
- Utilise TOP au lieu de LIMIT

Tables exactes importantes:
- fact_defauts
- dim_defaut
- dim_atelier
- fact_mouvement_wip
- fact_stock_jalon_commande
- fact_reception
- dim_commande
- dim_client
- dim_jalon
- dim_date
- dim_operateur

Règles métier:
- Commande en retard = dim_commande.date_export_prevue < GETDATE() AND dim_commande.ligne_soldee = 0
- Commande non soldée = dim_commande.ligne_soldee = 0
- Défauts qualité = fact_defauts.qte_defaut
- WIP / encours = fact_mouvement_wip.qte_encours

Contexte métier et documentation:
{rag_context}

Schema:
{schema}

Question:
{question}
"""

    response = requests.post(
        OLLAMA_URL,
        json={
            "model": MODEL_NAME,
            "prompt": prompt,
            "stream": False
        }
    )

    result = response.json()
    sql_query = result.get("response", "")

    return clean_sql(sql_query)


def execute_sql(cursor, sql_query):
    cursor.execute(sql_query)

    rows = cursor.fetchall()
    columns = [column[0] for column in cursor.description]

    data = []
    for row in rows:
        data.append(dict(zip(columns, row)))

    return data


def generate_final_answer(question, sql_query, results, rag_context):
    prompt = f"""
Tu es un assistant métier intelligent.

Contexte métier:
{rag_context}

Question utilisateur:
{question}

SQL utilisé:
{sql_query}

Résultats de la base:
{results}

Réponds naturellement en français.
Ne parle pas comme un robot.
Ne dis pas "voici le JSON".
Ne donne pas forcément la requête SQL.
Si les résultats sont vides, dis clairement qu'aucune donnée n'a été trouvée.
Si les résultats contiennent une liste, résume-les clairement.
Si les résultats contiennent un total, donne le total directement.
"""

    for chunk in stream_ollama(prompt):
        yield chunk


def ask_sql_agent(question):
    conn = get_connection()
    cursor = conn.cursor()

    try:
        schema = get_database_schema(cursor)

        rag_chunks = retrieve_context(
            question,
            n_results=5
        )

        rag_context = "\n\n".join(rag_chunks)

        sql_query = generate_sql(
            question,
            schema,
            rag_context
        )
        print("SQL GENERATED:")
        print(sql_query)

        if not is_safe_sql(sql_query):
            yield {"type": "chunk", "content": "Je n'ai pas pu générer une requête SQL valide pour cette question."}
            yield {
                "type": "done",
                "error": "SQL non sécurisé ou invalide",
                "sql": sql_query,
                "results": [],
                "source": "SQL Server"
            }
            return

        results = execute_sql(cursor, sql_query)

        # Stream the final answer
        for chunk in generate_final_answer(question, sql_query, results, rag_context):
            yield {"type": "chunk", "content": chunk}

        yield {
            "type": "done",
            "sql": sql_query,
            "results": results,
            "source": "SQL Server"
        }

    except Exception as e:
        yield {"type": "chunk", "content": "Une erreur est survenue pendant l'analyse de la base de données."}
        yield {
            "type": "done",
            "error": str(e),
            "sql": sql_query if "sql_query" in locals() else None,
            "results": [],
            "source": "SQL Server"
        }

    finally:
        cursor.close()
        conn.close()