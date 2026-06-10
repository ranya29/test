from flask import Flask
from flask_cors import CORS

from config import Config
from extensions import db, jwt
from routes.prediction_routes import prediction_bp
from routes.auth_routes import auth_bp
from routes.user_routes import user_bp
from routes.profile_routes import profile_bp
from routes.chat_routes import chat_bp
from routes.document_routes import document_bp
from routes.transcription_routes import transcription_bp
from models.user import User


app = Flask(__name__)
app.config.from_object(Config)

CORS(app, origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173"
])

db.init_app(app)
jwt.init_app(app)
app.register_blueprint(prediction_bp, url_prefix="/api")
app.register_blueprint(auth_bp, url_prefix="/api")
app.register_blueprint(user_bp, url_prefix="/api")
app.register_blueprint(profile_bp, url_prefix="/api")
app.register_blueprint(chat_bp, url_prefix="/api")
app.register_blueprint(document_bp, url_prefix="/api")
app.register_blueprint(transcription_bp, url_prefix="/api")

@app.route("/")
def home():
    return {"message": "Backend is running"}


with app.app_context():
    db.create_all()

    # Pré-charger le modèle Whisper au démarrage
    try:
        from services.transcription_service import get_model
        print("[Whisper] Pré-chargement du modèle Whisper...")
        get_model()
    except Exception as e:
        print(f"[Whisper] Erreur lors du pré-chargement du modèle Whisper: {e}")


    if not User.query.filter_by(email="admin@test.com").first():
        admin = User(
            nom="Admin",
            email="admin@test.com",
            role="admin"
        )
        admin.set_password("1234")

        db.session.add(admin)
        db.session.commit()

        print("Admin created: admin@test.com / 1234")

if __name__ == "__main__":
    app.run(debug=False, use_reloader=False)