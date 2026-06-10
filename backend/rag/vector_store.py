import chromadb

CHROMA_PATH = "chroma_db"
COLLECTION_NAME = "connaissance_metier"

client = chromadb.PersistentClient(path=CHROMA_PATH)

collection = client.get_or_create_collection(
    name=COLLECTION_NAME
)


def add_documents(ids, embeddings, documents, metadatas):
    """
    Ajouter les documents dans ChromaDB
    """

    collection.add(
        ids=ids,
        embeddings=embeddings,
        documents=documents,
        metadatas=metadatas
    )


def search_documents(query_embedding, n_results=3):
    """
    Chercher les documents les plus proches de la question
    """

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=n_results
    )

    return results


def reset_collection():
    """
    Supprimer et recréer la collection.
    Utile quand tu veux réindexer les documents.
    """

    global collection

    client.delete_collection(name=COLLECTION_NAME)

    collection = client.get_or_create_collection(
        name=COLLECTION_NAME
    )