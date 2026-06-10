from flask import Blueprint, request, jsonify
import os

document_bp = Blueprint("documents", __name__)

UPLOAD_FOLDER = "data/documents"


@document_bp.route("/documents/upload", methods=["POST"])
def upload_document():

    file = request.files.get("file")

    if not file:
        return jsonify({
            "error": "Aucun fichier reçu"
        }), 400

    os.makedirs(UPLOAD_FOLDER, exist_ok=True)

    file_path = os.path.join(
        UPLOAD_FOLDER,
        file.filename
    )

    file.save(file_path)

    return jsonify({
        "message": "Document uploadé avec succès",
        "filename": file.filename
    })