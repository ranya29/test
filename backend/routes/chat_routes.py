from flask import Blueprint, request, jsonify, Response, stream_with_context
from flask_jwt_extended import jwt_required
import requests
import traceback
import json

from agent_service import run_agent

chat_bp = Blueprint("chat", __name__)
DEFAULT_MODEL = "agent_sql_rag"


@chat_bp.route("/models", methods=["GET"])
@jwt_required()
def list_models():
    try:
        response = requests.get("http://127.0.0.1:11434/api/tags", timeout=5)
        response.raise_for_status()
        data = response.json()
        models = [m["name"] for m in data.get("models", []) if "embed" not in m["name"].lower()]
        if not models:
            models = ["qwen2.5:3b"]
        return jsonify({"models": models})
    except Exception as e:
        print(f"Error fetching Ollama models: {e}")
        return jsonify({"models": ["qwen2.5:3b"]})


@chat_bp.route("/chat", methods=["POST"])
@jwt_required()
def chat():
    data = request.get_json()
    if not data or "messages" not in data:
        return jsonify({"error": "Messages requis"}), 400

    last_user_message = ""
    history_str = ""
    
    if data["messages"]:
        last_msg = data["messages"][-1]
        if last_msg.get("role") == "user":
            last_user_message = last_msg.get("content", "").strip()
            
        # Build history string from previous messages
        if data.get("use_memory", False) and len(data["messages"]) > 1:
            for msg in data["messages"][:-1]:
                role = "Utilisateur" if msg.get("role") == "user" else "Assistant"
                history_str += f"{role}: {msg.get('content')}\n"

    if not last_user_message:
        return jsonify({"error": "Message utilisateur requis"}), 400

    def generate():
        try:
            print("QUESTION FRONTEND:", last_user_message)
            if history_str:
                print("HISTORIQUE UTILISÉ")

            for item in run_agent(last_user_message, history=history_str):
                # Ensure the default model is included in the 'done' event if not present
                if item.get("type") == "done" and "model" not in item:
                    item["model"] = DEFAULT_MODEL
                yield f"data: {json.dumps(item)}\n\n"
        except Exception as e:
            print("ERREUR AGENT:", e)
            traceback.print_exc()
            yield f"data: {json.dumps({'type': 'error', 'error': f'Erreur agent IA : {str(e)}'})}\n\n"

    return Response(stream_with_context(generate()), mimetype='text/event-stream')
