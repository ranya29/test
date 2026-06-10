from rag.embedder import get_embedding
from rag.vector_store import search_documents


def retrieve_context(question, n_results=1):
    """
    Recherche le contexte métier pertinent dans ChromaDB.
    """

    query_embedding = get_embedding(question)

    results = search_documents(
        query_embedding=query_embedding,
        n_results=n_results
    )

    documents = results["documents"][0]

    return documents