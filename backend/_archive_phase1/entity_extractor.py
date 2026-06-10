import re
import unicodedata


def normalize(text):
    text = text.lower()
    text = unicodedata.normalize("NFD", text)
    text = "".join(c for c in text if unicodedata.category(c) != "Mn")
    return text


def extract_reference_commande(question):
    match = re.search(r"\b[A-Z]{1,4}\d{4,}\b", question.upper())
    if match:
        return match.group(0)
    return None


def extract_client_name(question):
    q = normalize(question)

    known_clients = [
        "calvin klein",
        "tommy",
        "tommy jeans",
        "tommy outlet",
        "teddy smith",
        "tho tommy outlet",
    ]

    for client in known_clients:
        if client in q:
            return client.upper()

    return None


def detect_display_mode(question):
    q = normalize(question)

    # Cas réponse unique : "la référence", "le client", "meilleur", "max"
    if any(phrase in q for phrase in [
    "la reference",
    "le reference",
    "la meilleure",
    "le meilleur",
    "meilleur",
    "meilleure",
    "le plus",
    "la plus",
    "plus grand",
    "maximum",
    "max"
]):
        return "best"

    # Cas tous les résultats
    if any(word in q for word in [
        "tous",
        "toutes",
        "all",
        "liste complete",
        "les references",
        "les clients"
    ]):
        return "all"

    # Cas classement top N
    if any(word in q for word in [
        "top",
        "classement"
    ]):
        return "top"

    # Cas minimum
    if any(word in q for word in [
        "minimum",
        "min",
        "plus petit",
        "moins"
    ]):
        return "min"

    # Cas dernier / récent
    if any(word in q for word in [
        "dernier",
        "derniere",
        "recent",
        "recente"
    ]):
        return "latest"

    return "normal"


def detect_metric(question):
    q = normalize(question)

    if any(word in q for word in [
        "reception",
        "recu",
        "receptionnee",
        "quantite reception",
        "qte reception"
    ]):
        return "reception"

    if any(word in q for word in [
        "mouvement",
        "mouvements",
        "nb mouvement",
        "nombre de mouvement",
        "nombre mouvements"
    ]):
        return "mouvements"

    if any(word in q for word in [
        "duree",
        "temps",
        "heures",
        "lent",
        "lente",
        "ralentissement"
    ]):
        return "duree"

    if any(word in q for word in [
        "defaut",
        "defauts",
        "qualite",
        "anomalie",
        "probleme"
    ]):
        return "defauts"

    if any(word in q for word in [
        "wip",
        "encours",
        "stock",
        "reste",
        "reste jalon",
        "quantite restante"
    ]):
        return "wip"

    if any(word in q for word in [
        "export",
        "retard export",
        "date export",
        "export prevu"
    ]):
        return "export"

    if any(word in q for word in [
        "commande",
        "commandes",
        "nombre commandes",
        "total commandes"
    ]):
        return "commandes"

    return None


def detect_dimension(question):
    q = normalize(question)

    if any(word in q for word in [
        "reference client",
        "references client",
        "référence client",
        "références client"
    ]):
        return "reference_client"

    if any(word in q for word in [
        "client",
        "clients"
    ]):
        return "client"

    if any(word in q for word in [
        "commande",
        "commandes",
        "ordre",
        "ordres"
    ]):
        return "commande"

    if any(word in q for word in [
        "jalon",
        "jalons",
        "etape",
        "étape"
    ]):
        return "jalon"

    if any(word in q for word in [
        "operateur",
        "opérateur",
        "matricule"
    ]):
        return "operateur"

    if any(word in q for word in [
        "atelier",
        "ateliers"
    ]):
        return "atelier"

    if any(word in q for word in [
        "defaut",
        "défaut",
        "defauts",
        "défauts"
    ]):
        return "defaut"

    return None


def detect_order(question):
    q = normalize(question)

    if any(word in q for word in ["minimum", "min", "plus petit", "moins"]):
        return "asc"

    if any(word in q for word in ["top", "meilleur", "meilleure", "maximum", "max", "plus grand", "plus de"]):
        return "desc"

    return None


def extract_entities(question):
    entities = {}

    reference_commande = extract_reference_commande(question)
    if reference_commande:
        entities["reference_commande"] = reference_commande

    client_name = extract_client_name(question)
    if client_name:
        entities["client_name"] = client_name

    entities["display_mode"] = detect_display_mode(question)
    entities["metric"] = detect_metric(question)
    entities["dimension"] = detect_dimension(question)
    entities["order"] = detect_order(question)

    return entities