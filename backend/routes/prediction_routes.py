from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required

from prediction.prediction_service import predict_command_delay


prediction_bp = Blueprint("prediction", __name__)


@prediction_bp.route("/prediction/retard", methods=["POST"])
@jwt_required()
def predict_retard():
    data = request.get_json()

    if not data or "reference_commande" not in data:
        return jsonify({
            "error": "reference_commande requise"
        }), 400

    reference_commande = data["reference_commande"].strip()

    result = predict_command_delay(reference_commande)

    if result.get("error"):
        return jsonify(result), 404

    return jsonify(result)