from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.user import User
from extensions import db

profile_bp = Blueprint("profile", __name__)


@profile_bp.route("/profile", methods=["GET"])
@jwt_required()
def get_profile():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))

    if not user:
        return jsonify({"message": "Utilisateur introuvable"}), 404

    return jsonify({
        "id": user.id,
        "nom": user.nom,
        "email": user.email,
        "role": user.role
    }), 200


@profile_bp.route("/profile", methods=["PUT"])
@jwt_required()
def update_profile():
    try:
        user_id = get_jwt_identity()
        user = db.session.get(User, int(user_id))

        if not user:
            return jsonify({"message": "Utilisateur introuvable"}), 404

        data = request.get_json() or {}

        if data.get("nom"):
            user.nom = data.get("nom")

        new_password = data.get("new_password")
        old_password = data.get("old_password")

        if new_password:
            if not old_password:
                return jsonify({"message": "L'ancien mot de passe est requis pour changer le mot de passe"}), 400
            
            if not user.check_password(old_password):
                return jsonify({"message": "L'ancien mot de passe est incorrect"}), 401
            
            user.set_password(new_password)

        db.session.commit()

        return jsonify({
            "message": "Profil modifié avec succès",
            "user": {
                "id": user.id,
                "nom": user.nom,
                "email": user.email,
                "role": user.role
            }
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": f"Erreur serveur : {str(e)}"}), 500