from sql.query_runner import run_query
from sql.sql_templates import SQL_TEMPLATES


def build_params(template, entities):
    params = []

    param_modes = template.get("param_modes", {})

    for entity_name in template.get("required_entities", []):
        value = entities.get(entity_name)

        if value is None or value == "":
            return None

        count = template.get("params_per_entity", {}).get(entity_name, 1)
        mode = param_modes.get(entity_name, "contains")

        for _ in range(count):

            if mode == "exact":
                params.append(str(value))

            elif mode == "contains":
                params.append(f"%{value}%")

            elif mode == "prefix":
                params.append(f"{value}%")

            elif mode == "suffix":
                params.append(f"%{value}")

            else:
                params.append(f"%{value}%")

    return params


def run_template(intent, entities):
    template = SQL_TEMPLATES.get(intent)

    if not template:
        return None

    params = build_params(template, entities)

    if params is None:
        return []

    return run_query(template["sql"], params)