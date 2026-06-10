import math


SIMPLE_RESULT_INTENTS = [
    "order_status",
    "client_references",
    "reception_by_client",
    "reception_by_reference_client",
    "top_reception_clients",
    "reception_by_operator",
    "orders_by_client",
    "defects_by_client",
    "wip_by_client",
    "slow_jalons",
    "top_defects",
    "blocked_jalons",
    "top_defect_workshops",
    "top_defect_category",
    "top_operators",
    "daily_reception",
    "high_wip_jalon",
    "unsold_orders",
    "weekly_exports",
]


def clean_value(value):
    if value is None:
        return "Non disponible"

    if isinstance(value, float) and math.isnan(value):
        return "Non disponible"

    if isinstance(value, float):
        if value.is_integer():
            return str(int(value))
        return str(round(value, 2))

    return str(value)


def format_sql_data(sql_data, limit=4):
    if not sql_data:
        return "Aucune donnée trouvée."

    try:
        limit = int(limit)
    except:
        limit = 10

    lines = []

    for row in sql_data[:limit]:
        parts = []

        for key, value in row.items():
            parts.append(f"{key}: {clean_value(value)}")

        lines.append(f"{len(lines) + 1}. " + " | ".join(parts))

    return "\n".join(lines)

def can_answer_directly(intent, sql_data):
    if not sql_data:
        return True

    return intent in SIMPLE_RESULT_INTENTS
def build_order_status_response(sql_data, limit=10):
    rows_with_reste = [
        row for row in sql_data
        if row.get("reste_jalon") is not None and row.get("reste_jalon") > 0
    ]

    if not rows_with_reste:
        return (
            "### État général\n"
            "La commande existe, mais aucun reste positif n’est présent dans les jalons.\n\n"
            "### Analyse\n"
            "Les flux entrée/sortie semblent équilibrés selon les données disponibles."
        )

    rows_with_reste = sorted(
        rows_with_reste,
        key=lambda row: row.get("reste_jalon", 0),
        reverse=True
    )

    main = rows_with_reste[0]

    response = (
        "### État général\n"
        f"La commande est principalement au jalon {main.get('nom_jalon')} "
        f"avec {clean_value(main.get('reste_jalon'))} pièces restantes.\n\n"
        "### Jalons importants\n"
    )

    for row in rows_with_reste[:limit]:
        response += (
            f"- {row.get('nom_jalon')} : "
            f"{clean_value(row.get('reste_jalon'))} pièces restantes"
        )

        if row.get("date_dernier_mouvement"):
            response += f", dernier mouvement le {clean_value(row.get('date_dernier_mouvement'))}"

        response += ".\n"

    response += (
        "\n### Analyse\n"
        "Les jalons affichés sont uniquement ceux qui ont un reste positif. "
        "Le jalon principal est déterminé par la quantité restante la plus élevée."
    )

    return response

def build_direct_response(intent, sql_data, limit=10):
    if not sql_data:
        return "### Résultat\nAucune donnée trouvée."

    if intent == "order_status":
        return build_order_status_response(sql_data, limit=limit)

    return "### Résultat\n" + format_sql_data(sql_data, limit=limit)