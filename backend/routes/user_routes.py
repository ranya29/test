from flask import Blueprint, jsonify, request
from extensions import db
from models.user import User
from flask_jwt_extended import jwt_required, get_jwt_identity

user_bp = Blueprint("users", __name__)


def is_admin():
    try:
        current_user_id = get_jwt_identity()
        if not current_user_id:
            return False
        current_user = User.query.get(int(current_user_id))
        return current_user and current_user.role == "admin"
    except Exception as e:
        print(f"Error in is_admin: {e}")
        return False

#  Lister tous les utilisateurs
@user_bp.route("/users", methods=["GET"])
@jwt_required()
def get_users():
    if not is_admin():
        return jsonify({"message": "Accès refusé : admin uniquement"}), 403

    users = User.query.all()
    return jsonify([{
        "id": user.id,
        "nom": user.nom,
        "email": user.email,
        "role": user.role
    } for user in users]), 200

#  Un seul utilisateur 
@user_bp.route("/users/<int:id>", methods=["GET"])
@jwt_required()
def get_user(id):
    if not is_admin():
        return jsonify({"message": "Accès refusé : admin uniquement"}), 403

    user = User.query.get(id)

    if not user:
        return jsonify({"message": "Utilisateur introuvable"}), 404

    return jsonify({
        "id": user.id,
        "nom": user.nom,
        "email": user.email,
        "role": user.role
    }), 200


@user_bp.route("/users", methods=["POST"])
@jwt_required()
def add_user():
    if not is_admin():
        return jsonify({"message": "Accès refusé : admin uniquement"}), 403

    data = request.get_json() or {}

    nom = data.get("nom")
    email = data.get("email")
    password = data.get("password")
    role = data.get("role")

    if not nom or not email or not password or not role:
        return jsonify({"message": "Tous les champs sont obligatoires"}), 400

    if role not in ["admin", "superviseur"]:
        return jsonify({"message": "Rôle invalide"}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"message": "Cet email existe déjà"}), 400

    try:
        new_user = User(nom=nom, email=email, role=role)
        new_user.set_password(password)

        db.session.add(new_user)
        db.session.commit()

        return jsonify({"message": "Utilisateur ajouté avec succès"}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": f"Erreur lors de la création : {str(e)}"}), 500


@user_bp.route("/users/<int:id>", methods=["PUT"])
@jwt_required()
def update_user(id):
    if not is_admin():
        return jsonify({"message": "Accès refusé : admin uniquement"}), 403

    user = User.query.get(id)

    if not user:
        return jsonify({"message": "Utilisateur introuvable"}), 404

    data = request.get_json() or {}

    if data.get("nom"):
        user.nom = data.get("nom")

    if data.get("email"):
        existing_user = User.query.filter_by(email=data.get("email")).first()
        if existing_user and existing_user.id != user.id:
            return jsonify({"message": "Cet email est déjà utilisé"}), 400
        user.email = data.get("email")

    if data.get("role"):
        if data.get("role") not in ["admin", "superviseur"]:
            return jsonify({"message": "Rôle invalide"}), 400
        user.role = data.get("role")

    if data.get("password"):
        user.set_password(data.get("password"))

    db.session.commit()

    return jsonify({"message": "Utilisateur modifié avec succès"}), 200


@user_bp.route("/users/<int:id>", methods=["DELETE"])
@jwt_required()
def delete_user(id):
    if not is_admin():
        return jsonify({"message": "Accès refusé : admin uniquement"}), 403

    user = User.query.get(id)

    if not user:
        return jsonify({"message": "Utilisateur introuvable"}), 404

    db.session.delete(user)
    db.session.commit()

    return jsonify({"message": "Utilisateur supprimé avec succès"}), 200