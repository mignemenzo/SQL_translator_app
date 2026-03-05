import anthropic
import json
from config import ANTHROPIC_API_KEY, CLAUDE_MODEL, MAX_TOKENS


def build_schema_description(schema: dict) -> str:
    if not schema:
        return "No schema provided."
    lines = ["Database schema:"]
    for table, columns in schema.items():
        col_strs = ", ".join(
            f"{col['name']} ({col['type']})" for col in columns
        )
        lines.append(f"  Table `{table}`: {col_strs}")
    return "\n".join(lines)


def translate_to_sql(
    natural_language: str,
    schema: dict,
    db_type: str = "postgresql",
    conversation_history: list = None,
) -> dict:
    client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)

    schema_desc = build_schema_description(schema)
    system_prompt = f"""You are an expert SQL query generator. Your job is to translate natural language questions into accurate SQL queries.

{schema_desc}

Target database: {db_type}

Rules:
- Output ONLY the SQL query, no explanations or markdown code blocks
- Use proper {db_type} syntax
- Write efficient, safe queries (avoid SELECT * when specific columns are known)
- For destructive operations (DELETE, DROP, TRUNCATE), add a safety comment
- If the question is ambiguous, make reasonable assumptions and write a comment explaining them
- Never include semicolons at the end unless it's multiple statements
"""

    messages = []
    if conversation_history:
        messages.extend(conversation_history)

    messages.append({"role": "user", "content": natural_language})

    response = client.messages.create(
        model=CLAUDE_MODEL,
        max_tokens=MAX_TOKENS,
        system=system_prompt,
        messages=messages,
    )

    sql = response.content[0].text.strip()

    # Remove markdown code fences if Claude included them
    if sql.startswith("```"):
        lines = sql.split("\n")
        sql = "\n".join(lines[1:-1]) if len(lines) > 2 else sql

    return {
        "sql": sql,
        "input_tokens": response.usage.input_tokens,
        "output_tokens": response.usage.output_tokens,
        "assistant_message": sql,
    }


def explain_sql(sql: str, db_type: str = "postgresql") -> dict:
    client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)

    response = client.messages.create(
        model=CLAUDE_MODEL,
        max_tokens=MAX_TOKENS,
        messages=[
            {
                "role": "user",
                "content": f"Explain this {db_type} SQL query in plain English, step by step:\n\n{sql}",
            }
        ],
    )

    return {
        "explanation": response.content[0].text.strip(),
        "input_tokens": response.usage.input_tokens,
        "output_tokens": response.usage.output_tokens,
    }


def fix_sql(sql: str, error: str, schema: dict, db_type: str = "postgresql") -> dict:
    client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)
    schema_desc = build_schema_description(schema)

    response = client.messages.create(
        model=CLAUDE_MODEL,
        max_tokens=MAX_TOKENS,
        messages=[
            {
                "role": "user",
                "content": (
                    f"This {db_type} SQL query failed with an error. Fix it.\n\n"
                    f"Query:\n{sql}\n\n"
                    f"Error:\n{error}\n\n"
                    f"{schema_desc}\n\n"
                    "Output ONLY the corrected SQL query, no explanations."
                ),
            }
        ],
    )

    fixed_sql = response.content[0].text.strip()
    if fixed_sql.startswith("```"):
        lines = fixed_sql.split("\n")
        fixed_sql = "\n".join(lines[1:-1]) if len(lines) > 2 else fixed_sql

    return {
        "sql": fixed_sql,
        "input_tokens": response.usage.input_tokens,
        "output_tokens": response.usage.output_tokens,
    }
