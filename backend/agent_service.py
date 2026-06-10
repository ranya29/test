from sql.sql_agent import ask_sql_agent
from rag.retriever import retrieve_context
from llm.client import call_ollama, stream_ollama
from prediction.prediction_service import (
    predict_command_delay,
    get_prediction_benchmarks,
    analyze_jalon_blockage,
)
import re


def is_prediction_question(question):
    q = question.lower()

    prediction_keywords = [
        "prédire",
        "predire",
        "prédiction",
        "prediction",
        "prévoir",
        "prevoir",
        "risque",
        "risque de retard",
        "retard futur",
        "va être en retard",
        "blocage",
    ]

    return any(word in q for word in prediction_keywords)


def ask_prediction_agent(question):
    q = question.lower()

    if "jalon" in q and "blocage" in q:
        reference_commande = extract_reference_commande(question)

        if not reference_commande:
            return {
                "answer": "Veuillez préciser une référence commande pour analyser les jalons à risque.",
                "sql": None,
                "results": [],
                "source": "PREDICTION",
            }

        result = analyze_jalon_blockage(reference_commande)

        if result.get("error"):
            return {
                "answer": result["error"],
                "sql": None,
                "results": [],
                "source": "PREDICTION",
            }

        lignes = []

        for item in result["jalons"]:
            raisons = ", ".join(item["raisons"]) if item["raisons"] else "aucune raison forte"

            lignes.append(
                f"- {item['nom_jalon']} : risque {item['niveau_blocage']} "
                f"(reste={item['reste_jalon']}, durée={item['duree_jalon_heures']}h, raisons: {raisons})"
            )

        answer = f"""
Analyse prédictive des jalons

Commande : {result['reference_commande']}

Jalons analysés :
{chr(10).join(lignes)}

Conclusion :
Cette analyse identifie les jalons pouvant présenter un risque de blocage selon le reste jalon, la durée passée et les flux de production.
"""

        return {
            "answer": answer,
            "sql": None,
            "results": result,
            "source": "PREDICTION",
        }

    reference_commande = extract_reference_commande(question)

    if not reference_commande:
        return {
            "answer": "Veuillez préciser une référence commande comme CP254049 pour analyser le risque prédictif.",
            "sql": None,
            "results": [],
            "source": "PREDICTION",
        }

    result = predict_command_delay(reference_commande)

    if result.get("error"):
        return {
            "answer": result["error"],
            "sql": None,
            "results": [],
            "source": "PREDICTION",
        }

    features = result["features"]
    benchmarks = get_prediction_benchmarks()

    prob_percent = round(result["probabilite_retard"] * 100, 1)

    duree = round(
        features.get("duree_jalon_moyenne") or 0,
        2
    )

    qte_entree = features.get("total_qte_entree") or 0
    qte_sortie = features.get("total_qte_sortie") or 0
    reste_jalon = features.get("total_reste_jalon") or 0
    mouvements = features.get("total_mouvements_jalon") or 0

    ligne_soldee = features.get("ligne_soldee")

    commande_soldee = ligne_soldee in [1, True]

    analyses = []

    ratio_reste = (
        reste_jalon / qte_entree
        if qte_entree > 0 else 0
    )

    ratio_sortie = (
        qte_sortie / qte_entree
        if qte_entree > 0 else 0
    )

    score_metier = 0

    if commande_soldee:
        analyses.append(
            "La commande est déjà soldée, ce qui réduit le risque actuel."
        )
    else:
        score_metier += 1

        analyses.append(
            "La commande n’est pas encore soldée."
        )

    if duree > benchmarks["duree_p75"]:
        score_metier += 1

        analyses.append(
            f"La durée moyenne des jalons ({duree} h) est supérieure au seuil historique "
            f"P75 ({round(benchmarks['duree_p75'], 2)} h)."
        )

    if ratio_reste > 0.30:
        score_metier += 1

        analyses.append(
            f"Le reste jalon représente "
            f"{round(ratio_reste * 100, 1)} % "
            f"des quantités entrées."
        )

    if ratio_sortie < 0.70 and qte_entree > 0:
        score_metier += 1

        analyses.append(
            f"Seulement "
            f"{round(ratio_sortie * 100, 1)} % "
            f"des quantités entrées sont sorties."
        )

    if mouvements > benchmarks["mouvements_p75"]:
        score_metier += 1

        analyses.append(
            f"Le nombre de mouvements ({mouvements}) est supérieur "
            f"au seuil historique P75 "
            f"({round(benchmarks['mouvements_p75'], 2)})."
        )

    if score_metier >= 4:
        risque_metier = "élevé"
    elif score_metier >= 2:
        risque_metier = "moyen"
    else:
        risque_metier = "faible"

    if not analyses:
        analyses.append(
            "Les indicateurs disponibles ne montrent pas d’anomalie forte."
        )

    analyse_text = "\n".join(
        f"- {item}"
        for item in analyses
    )

    answer = f"""
Analyse prédictive de la commande {result['reference_commande']}

Niveau de risque ML : {result['niveau_risque']}
Niveau de risque métier : {risque_metier}
Score métier : {score_metier}/5

Probabilité estimée de retard : {prob_percent} %

Indicateurs analysés :
- Quantité planifiée : {features.get('qte_planifiee_source')}
- Commande soldée : {features.get('ligne_soldee')}
- Reste jalon total : {reste_jalon}
- Durée moyenne des jalons : {duree} heures
- Nombre de mouvements jalon : {mouvements}
- Quantité entrée totale : {qte_entree}
- Quantité sortie totale : {qte_sortie}

Analyse métier :
{analyse_text}

Conclusion :
Cette prédiction combine le modèle IA et des règles métier basées sur les flux, les durées et les quantités de production.
"""

    return {
        "answer": answer,
        "sql": None,
        "results": result,
        "source": "PREDICTION",
    }
def extract_reference_commande(question):
    match = re.search(r"CP\d+", question.upper())

    if match:
        return match.group(0)

    return None


def is_rag_question(question):
    q = question.lower()

    rag_keywords = [
        "que signifie",
        "c'est quoi",
        "c est quoi",
        "définition",
        "definition",
        "explique",
        "rôle",
        "role",
        "que veut dire",
        "signification",
        "comment fonctionne",
        "notion",
    ]

    return any(word in q for word in rag_keywords)


def is_sql_question(question):
    q = question.lower()

    sql_keywords = [
        "combien",
        "liste",
        "affiche",
        "donne",
        "montre",
        "top",
        "total",
        "somme",
        "moyenne",
        "nombre",
        "quantité",
        "quantite",
        "commande",
        "client",
        "atelier",
        "jalon",
        "défaut",
        "defaut",
        "wip",
        "encours",
        "réception",
        "reception",
        "retard",
        "export",
    ]

    return any(word in q for word in sql_keywords)


def ask_rag_agent(question, history=""):
    chunks = retrieve_context(question, n_results=3)
    print("CHUNKS RAG:", chunks)
    context = "\n\n".join(chunks) if chunks else ""

    history_block = f"Historique de la conversation:\n{history}\n" if history else ""

    prompt = f"""
Tu es un assistant métier intelligent spécialisé dans le domaine textile, industriel et data.

{history_block}
Contexte:
{context}

Question:
{question}

Réponds naturellement en français.
Si l'information n'existe pas dans le contexte, indique-le honnêtement.
"""

    for chunk in stream_ollama(prompt):
        yield {"type": "chunk", "content": chunk}

    yield {
        "type": "done",
        "sql": None,
        "results": [],
        "source": "RAG",
    }


def ask_general_agent(question, history=""):
    history_block = f"Historique de la conversation:\n{history}\n" if history else ""

    prompt = f"""
Tu es un assistant IA utile.

{history_block}
Question:
{question}

Réponds naturellement en français.
"""

    for chunk in stream_ollama(prompt):
        yield {"type": "chunk", "content": chunk}

    yield {
        "type": "done",
        "sql": None,
        "results": [],
        "source": "GENERAL",
    }


def run_agent(question, history=""):
    if is_prediction_question(question):
        print("SOURCE = PREDICTION")
        result = ask_prediction_agent(question)
        yield {"type": "chunk", "content": result.get("answer", "")}
        yield {
            "type": "done",
            "sql": result.get("sql"),
            "results": result.get("results"),
            "source": result.get("source", "PREDICTION")
        }
        return

    if is_rag_question(question):
        print("SOURCE = RAG")
        for chunk in ask_rag_agent(question, history):
            yield chunk
        return

    if is_sql_question(question):
        print("SOURCE = SQL")
        for chunk in ask_sql_agent(question):
            yield chunk
        return

    print("SOURCE = GENERAL")
    for chunk in ask_general_agent(question, history):
        yield chunk