from flask import Flask, request, jsonify
from flask_cors import CORS
from config import CORS_ORIGIN, PORT, FLASK_DEBUG, ANTHROPIC_API_KEY
from database import get_schema, execute_query, test_connection
from translator import translate_to_sql, explain_sql, fix_sql

app = Flask(__name__)
CORS(app, origins=[CORS_ORIGIN])

# In-memory session store (conversation history per session)
sessions: dict = {}


def get_session(session_id: str) -> dict:
    if session_id not in sessions:
        sessions[session_id] = {
            "history": [],
            "db_config": None,
            "schema": {},
        }
    return sessions[session_id]


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "api_key_set": bool(ANTHROPIC_API_KEY)})


@app.route("/api/connect", methods=["POST"])
def connect():
    data = request.json or {}
    db_config = data.get("db_config", {})
    session_id = data.get("session_id", "default")

    result = test_connection(db_config)
    if not result["success"]:
        return jsonify(result), 400

    session = get_session(session_id)
    session["db_config"] = db_config

    try:
        schema = get_schema(db_config)
        session["schema"] = schema
        return jsonify({
            "success": True,
            "message": "Connected successfully",
            "schema": schema,
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/schema", methods=["GET"])
def schema():
    session_id = request.args.get("session_id", "default")
    session = get_session(session_id)
    return jsonify({"schema": session.get("schema", {})})


@app.route("/api/translate", methods=["POST"])
def translate():
    data = request.json or {}
    question = data.get("question", "").strip()
    session_id = data.get("session_id", "default")
    db_type = data.get("db_type", "postgresql")

    if not question:
        return jsonify({"error": "Question is required"}), 400
    if not ANTHROPIC_API_KEY:
        return jsonify({"error": "ANTHROPIC_API_KEY not configured"}), 500

    session = get_session(session_id)
    schema = session.get("schema", {})

    # Use provided db_type or infer from stored config
    if session.get("db_config"):
        db_type = session["db_config"].get("type", db_type)

    try:
        result = translate_to_sql(
            natural_language=question,
            schema=schema,
            db_type=db_type,
            conversation_history=session["history"],
        )
        # Update conversation history for multi-turn support
        session["history"].append({"role": "user", "content": question})
        session["history"].append({"role": "assistant", "content": result["assistant_message"]})

        return jsonify({
            "success": True,
            "sql": result["sql"],
            "usage": {
                "input_tokens": result["input_tokens"],
                "output_tokens": result["output_tokens"],
            },
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/execute", methods=["POST"])
def execute():
    data = request.json or {}
    sql = data.get("sql", "").strip()
    session_id = data.get("session_id", "default")
    db_config_override = data.get("db_config")

    if not sql:
        return jsonify({"error": "SQL query is required"}), 400

    session = get_session(session_id)
    db_config = db_config_override or session.get("db_config")

    if not db_config:
        return jsonify({"error": "No database connection configured"}), 400

    try:
        result = execute_query(db_config, sql)
        return jsonify(result)
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/explain", methods=["POST"])
def explain():
    data = request.json or {}
    sql = data.get("sql", "").strip()
    session_id = data.get("session_id", "default")

    if not sql:
        return jsonify({"error": "SQL is required"}), 400

    session = get_session(session_id)
    db_type = "postgresql"
    if session.get("db_config"):
        db_type = session["db_config"].get("type", db_type)

    try:
        result = explain_sql(sql, db_type)
        return jsonify({"success": True, "explanation": result["explanation"]})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/fix", methods=["POST"])
def fix():
    data = request.json or {}
    sql = data.get("sql", "").strip()
    error = data.get("error", "").strip()
    session_id = data.get("session_id", "default")

    if not sql or not error:
        return jsonify({"error": "SQL and error are required"}), 400

    session = get_session(session_id)
    db_type = "postgresql"
    schema = session.get("schema", {})
    if session.get("db_config"):
        db_type = session["db_config"].get("type", db_type)

    try:
        result = fix_sql(sql, error, schema, db_type)
        return jsonify({"success": True, "sql": result["sql"]})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/clear-history", methods=["POST"])
def clear_history():
    data = request.json or {}
    session_id = data.get("session_id", "default")
    session = get_session(session_id)
    session["history"] = []
    return jsonify({"success": True, "message": "Conversation history cleared"})


if __name__ == "__main__":
    app.run(debug=FLASK_DEBUG, port=PORT)
