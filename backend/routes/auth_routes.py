from flask import Blueprint, request, jsonify
from models.user import User
from flask_jwt_extended import create_access_token

auth_bp = Blueprint("auth", __name__) #Crée un groupe de routes nommé auth — permet de séparer la logique d'authentification du reste de l'application.


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"message": "Email et mot de passe obligatoires"}), 400

    user = User.query.filter_by(email=email).first()

    if not user or not user.check_password(password):
        return jsonify({"message": "Identifiants invalides"}), 401

    token = create_access_token(identity=str(user.id))

    return jsonify({
        "message": "Connexion réussie",
        "token": token,
        "user": {
            "id": user.id,
            "nom": user.nom,
            "email": user.email,
            "role": user.role
        }
    }), 200