import requests

BASE_URL = "http://127.0.0.1:5000/api/chat"
import requests

BASE_URL = "http://127.0.0.1:5000/api"
LOGIN_URL = f"{BASE_URL}/login"
CHAT_URL = f"{BASE_URL}/chat"

login_response = requests.post(
    LOGIN_URL,
    json={
        "email": "TON_EMAIL",
        "password": "TON_PASSWORD"
    }
)

print("LOGIN STATUS:", login_response.status_code)
print(login_response.text)

token = login_response.json().get("access_token")

headers = {
    "Authorization": f"Bearer {token}"
}
questions = [

    # COMMANDES
    "où est la commande CP254049",
    "dernier mouvement commande CP254049",
    "quels jalons a parcouru la commande CP254049",
    "date export commande CP254049",
    "semaine export commande CP254049",
    "quantité planifiée commande CP254049",
    "est-ce que la commande CP254049 est soldée",
    "quelles commandes sont critiques",
    "quelles commandes sont en retard",

    # WIP
    "quels jalons bloquent les commandes",
    "quel jalon a le plus de temps",
    "quelle quantité est encore en encours",
    "quel jalon contient le plus de quantité en encours",

    # QUALITE
    "quels défauts sont les plus fréquents",
    "quels sont les défauts lavage",
    "quelles sont les catégories de défauts",
    "défauts du client CALVIN KLEIN",
    "quel atelier génère le plus de défauts",

    # RECEPTION
    "top clients réception",
    "quantité réceptionnée pour CALVIN KLEIN",
    "réception par opérateur 4977",
    "quelle quantité a été réceptionnée à la date 2025-01-25",

    # CLIENTS
    "les références client de CALVIN KLEIN",
    "cette référence 4500595481-EUR correspond à quel client",
    "ce client CALVIN KLEIN a combien de références"
]

for q in questions:

    try:

        response = requests.post(
            BASE_URL,
            json={"message": q}
        )

        print("\n===================================================")
        print("QUESTION :", q)
        print("STATUS :", response.status_code)

        data = response.json()

        print("REPONSE :")
        print(data.get("response"))

    except Exception as e:

        print("ERREUR :", q)
        print(e)