import re
from rag.retriever import retrieve_context


KEYWORD_INTENT_RULES = [

    # COMMANDES
    {
        "intent": "order_status",
        "must_any": [
            ["commande", "reference commande", "référence commande", "of", "cp"],
            [
                "ou", "où", "etat", "état", "statut", "position",
                "jalon", "reste", "suivi", "localisation",
                "dernier mouvement", "dernier jalon",
                "derniere etape", "dernière étape",
                "dernier passage", "situation", "avancement"
            ]
        ]
    },
    {
        "intent": "late_orders",
        "must_any": [
            ["commande", "commandes"],
            ["retard", "retardee", "retardée", "en retard"]
        ]
    },
    {
        "intent": "critical_orders",
        "must_any": [
            ["commande", "commandes"],
            ["critique", "critiques", "bloque", "bloquée", "bloquées", "lente", "ralentie"]
        ]
    },
    {
        "intent": "unsold_orders",
        "must_any": [
            ["commande", "commandes"],
            ["non soldee", "non soldée", "ouverte", "ouvertes", "pas soldee", "pas soldée"]
        ]
    },
    {
        "intent": "weekly_exports",
        "must_any": [
            ["commande", "commandes", "export"],
            ["cette semaine", "semaine", "exporter", "expedition", "expédition"]
        ]
    },
    {
        "intent": "risk_orders",
        "must_any": [
            ["commande", "commandes"],
            ["risque", "risquent", "a surveiller", "à surveiller", "retard potentiel"]
        ]
    },
    {
        "intent": "urgent_orders",
        "must_any": [
            ["commande", "commandes"],
            ["urgent", "urgente", "urgentes", "prioritaire", "prioritaires"]
        ]
    },
    {
        "intent": "orders_summary",
        "must_any": [
            ["commande", "commandes", "ordre", "ordres"],
            ["combien", "nombre", "total", "statistique", "resume", "résumé"]
        ]
    },

    # RECEPTION
    {
        "intent": "top_reception_clients",
        "must_any": [
            ["client", "clients", "reference client", "référence client"],
            ["reception", "réception", "receptionnee", "réceptionnée", "recu", "reçu"],
            ["top", "meilleur", "meilleure", "max", "plus grande", "classement"]
        ]
    },
    {
        "intent": "top_operators",
        "must_any": [
            ["operateur", "opérateur", "matricule"],
            ["top", "meilleur", "plus actif", "classement", "plus de reception", "plus de réception"]
        ]
    },
    {
        "intent": "daily_reception",
        "must_any": [
            ["reception", "réception", "receptionnee", "réceptionnée"],
            ["aujourd hui", "aujourd’hui", "jour", "date", "quotidien", "quotidienne"]
        ]
    },
    {
        "intent": "reception_by_operator",
        "must_any": [
            ["operateur", "opérateur", "matricule"],
            ["reception", "réception", "receptionnee", "réceptionnée", "quantite", "quantité"]
        ]
    },
    {
        "intent": "reception_by_client",
        "must_any": [
            ["client", "clients", "reference client", "référence client"],
            ["reception", "réception", "receptionnee", "réceptionnée", "recu", "reçu", "quantite", "quantité"]
        ]
    },

    # CLIENTS
    {
        "intent": "client_references",
        "must_any": [
            ["client", "clients"],
            ["reference", "référence", "references", "références", "code client", "identifiant"]
        ]
    },

    # WIP / JALONS
    {
        "intent": "total_wip",
        "must_any": [
            ["quantite", "quantité", "qte", "combien", "total", "somme"],
            ["encours", "wip"]
        ]
    },
    {
        "intent": "high_wip_jalon",
        "must_any": [
            ["jalon", "jalons"],
            ["plus grand wip", "plus de stock", "plus grand reste", "encours eleve", "encours élevé"]
        ]
    },
    {
        "intent": "blocked_jalons",
        "must_any": [
            ["jalon", "jalons", "production"],
            ["blocage", "bloque", "bloqué", "bloquer", "ralenti", "ralentissement", "lent", "lente"]
        ]
    },
    {
        "intent": "production_blocking",
        "must_any": [
            ["production", "flux", "commande", "commandes"],
            ["blocage", "bloque", "bloqué", "ralenti", "ralentissement"]
        ]
    },
    {
        "intent": "slow_jalons",
        "must_any": [
            ["jalon", "jalons", "etape", "étape"],
            ["duree", "durée", "temps", "lent", "lente", "ralentit", "retard"]
        ]
    },
    {
        "intent": "wip_by_client",
        "must_any": [
            ["client", "clients"],
            ["wip", "encours", "stock", "reste", "jalon"]
        ]
    },

    # QUALITE
    {
        "intent": "top_clients_defects",
        "must_any": [
            ["client", "clients"],
            ["defaut", "défaut", "defauts", "défauts", "qualite", "qualité"],
            ["top", "plus", "classement"]
        ]
    },
    {
        "intent": "top_defect_workshops",
        "must_any": [
            ["atelier", "ateliers", "wic", "wic2", "fic"],
            ["defaut", "défaut", "defauts", "défauts", "qualite", "qualité"]
        ]
    },
    {
        "intent": "top_defect_category",
        "must_any": [
            ["categorie", "catégorie", "type"],
            ["defaut", "défaut", "defauts", "défauts", "qualite", "qualité"]
        ]
    },
    {
        "intent": "critical_quality",
        "must_any": [
            ["qualite", "qualité", "defaut", "défaut", "defauts", "défauts"],
            ["critique", "grave", "important", "risque"]
        ]
    },
    {
        "intent": "top_defects",
        "must_any": [
            ["defaut", "défaut", "defauts", "défauts", "qualite", "qualité"],
            ["top", "principal", "principaux", "plus", "classement", "frequent", "fréquent"]
        ]
    },
    {
        "intent": "defects_by_client",
        "must_any": [
            ["client", "clients"],
            ["defaut", "défaut", "defauts", "défauts", "qualite", "qualité", "anomalie", "probleme", "problème"]
        ]
    },
    {
        "intent": "lavage_defects_summary",
        "must_any": [
            ["lavage"],
            ["defaut", "défaut", "defauts", "défauts", "qualite", "qualité"]
        ]
    },
]


def normalize(text):
    text = text.lower()

    replacements = {
        "é": "e",
        "è": "e",
        "ê": "e",
        "à": "a",
        "ù": "u",
        "ô": "o",
        "î": "i",
        "ç": "c"
    }

    for old, new in replacements.items():
        text = text.replace(old, new)

    return text


def clean_text(text):
    text = normalize(text)
    return text.replace("'", " ").replace("-", " ").replace("_", " ")


def extract_intent_from_text(text):
    match = re.search(r"Intent\s*:\s*([a-zA-Z0-9_]+)", text)

    if match:
        return match.group(1).strip()

    return None


def contains_any_group(q, group):
    return any(normalize(word) in q for word in group)


def rule_based_intent(question):
    q = clean_text(question)

    for rule in KEYWORD_INTENT_RULES:
        ok = all(
            contains_any_group(q, group)
            for group in rule["must_any"]
        )

        if ok:
            return rule["intent"]

    return None


def classify_intent(question, n_results=5):
    forced_intent = rule_based_intent(question)

    if forced_intent:
        chunks = retrieve_context(
            question,
            n_results=n_results
        )

        context = "\n\n---\n\n".join(chunks) if chunks else ""

        return forced_intent, context

    chunks = retrieve_context(
        question,
        n_results=n_results
    )

    if not chunks:
        return None, ""

    context = "\n\n---\n\n".join(chunks)

    for chunk in chunks:
        intent = extract_intent_from_text(chunk)

        if intent:
            return intent, context

    return None, context