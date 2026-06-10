import requests

OLLAMA_EMBEDDING_URL = "http://localhost:11434/api/embeddings"
EMBEDDING_MODEL = "nomic-embed-text"


def get_embedding(text: str):
    """
    Transforme un texte en embedding avec Ollama + nomic-embed-text.
    """

    response = requests.post(
        OLLAMA_EMBEDDING_URL,
        json={
            "model": EMBEDDING_MODEL,
            "prompt": text
        },
        timeout=60
    )

    response.raise_for_status()

    data = response.json()

    return data["embedding"]