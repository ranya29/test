from rag.loader import load_documents
from rag.splitter import split_text
from rag.embedder import get_embedding
from rag.vector_store import add_documents, reset_collection

documents = load_documents()

reset_collection()

ids = []
embeddings = []
chunks = []
metadatas = []

doc_id = 0

for doc in documents:

    split_chunks = split_text(doc["content"])

    for chunk in split_chunks:

        embedding = get_embedding(chunk)

        ids.append(f"doc_{doc_id}")

        embeddings.append(embedding)

        chunks.append(chunk)

        metadatas.append({
            "source": doc["filename"]
        })

        doc_id += 1

add_documents(
    ids=ids,
    embeddings=embeddings,
    documents=chunks,
    metadatas=metadatas
)

print("Documents indexés dans ChromaDB.")