import os


DOCS_PATH = "docs"


def load_documents():
    """
    Charge tous les fichiers .txt du dossier docs/
    et retourne une liste de documents structurés.
    """

    documents = []

    if not os.path.exists(DOCS_PATH):
        print(f"[ERREUR] Dossier introuvable: {DOCS_PATH}")
        return documents

    for filename in os.listdir(DOCS_PATH):

        if not filename.endswith(".txt"):
            continue

        filepath = os.path.join(DOCS_PATH, filename)

        try:
            with open(filepath, "r", encoding="utf-8") as f:

                content = f.read().strip()

                if not content:
                    print(f"[WARNING] Fichier vide ignoré: {filename}")
                    continue

                documents.append({
                    "filename": filename,
                    "content": content,
                    "source": filepath
                })

                print(f"[OK] Document chargé: {filename}")

        except Exception as e:
            print(f"[ERREUR] Impossible de charger {filename}: {e}")

    print(f"\nTotal documents chargés: {len(documents)}")

    return documents