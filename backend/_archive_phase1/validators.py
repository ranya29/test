def validate_llm_response(response, sql_data):
    if not response:
        return "### Résultat\nRéponse vide générée."

    response = response.strip()
    lower_response = response.lower()

    if not sql_data:
        return "### Résultat\nAucune donnée trouvée."

    forbidden_words = [
        "probablement",
        "peut-être",
        "je suppose",
        "il semble que",
    ]

    for word in forbidden_words:
        if word in lower_response:
            return (
                "### Résultat\n"
                "Analyse impossible avec les données disponibles."
            )

    contradiction_phrases = [
        "aucune donnée trouvée",
        "n'a pas été trouvée",
        "n’a pas été trouvée",
        "pas d'informations spécifiques",
        "pas d’informations spécifiques",
    ]

    for phrase in contradiction_phrases:
        if phrase in lower_response:
            return (
                "### Résultat\n"
                "Des données existent, mais la réponse générée est incohérente."
            )

    return response