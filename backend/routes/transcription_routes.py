import os
import uuid
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from werkzeug.utils import secure_filename
from services.transcription_service import transcribe_audio

transcription_bp = Blueprint("transcription", __name__)

# Extensions audio acceptées
ALLOWED_EXTENSIONS = {"webm", "wav", "mp3", "m4a", "ogg", "flac", "aac"}

def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

@transcription_bp.route("/transcribe", methods=["POST"])
@jwt_required()
def transcribe():
    """
    Route POST pour recevoir un fichier audio, le transcrire avec faster-whisper, 
    puis supprimer le fichier temporaire.
    """
    # 1. Vérifier si un fichier est présent dans la requête
    if "file" not in request.files:
        return jsonify({
            "success": False,
            "error": "Aucun fichier audio fourni."
        }), 400

    file = request.files["file"]

    # 2. Vérifier si le nom du fichier est vide
    if file.filename == "":
        return jsonify({
            "success": False,
            "error": "Nom de fichier vide."
        }), 400

    # 3. Vérifier le format du fichier
    if not allowed_file(file.filename):
        return jsonify({
            "success": False,
            "error": "Format audio non supporté (formats acceptés: webm, wav, mp3, m4a)."
        }), 400

    # 4. Sauvegarder temporairement le fichier
    temp_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "temp")
    os.makedirs(temp_dir, exist_ok=True)

    filename = secure_filename(file.filename)
    # Rendre le nom de fichier unique pour éviter les conflits en cas de requêtes simultanées
    unique_filename = f"{uuid.uuid4().hex}_{filename}"
    temp_path = os.path.join(temp_dir, unique_filename)

    try:
        file.save(temp_path)

        # 5. Lancer faster-whisper via le service dédié
        text = transcribe_audio(temp_path)

        # 6. Retourner le résultat
        return jsonify({
            "success": True,
            "text": text
        }), 200

    except Exception as e:
        print(f"Erreur de route transcription: {e}")
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

    finally:
        # 7. Supprimer le fichier temporaire dans tous les cas
        if os.path.exists(temp_path):
            try:
                os.remove(temp_path)
            except Exception as cleanup_err:
                print(f"Erreur de nettoyage du fichier temporaire {temp_path}: {cleanup_err}")
