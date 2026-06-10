def split_text(text):
    chunks = []

    parts = text.split("---")

    for part in parts:
        clean = part.strip()

        if clean:
            chunks.append(clean)

    return chunks