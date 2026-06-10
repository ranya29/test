import os
import subprocess
from faster_whisper import WhisperModel
from flask import current_app
from config import Config

_model = None

def get_model():
    """
    Retourne l'instance unique du modèle faster-whisper (pattern Singleton).
    Le modèle est chargé une seule fois et réutilisé pour toutes les requêtes.
    """
    global _model
    if _model is None:
        model_size = "small"
        local_files_only = False
        try:
            if current_app:
                model_size = current_app.config.get("WHISPER_MODEL_SIZE", "small")
                local_files_only = current_app.config.get("WHISPER_LOCAL_FILES_ONLY", False)
            else:
                model_size = Config.WHISPER_MODEL_SIZE
                local_files_only = Config.WHISPER_LOCAL_FILES_ONLY
        except Exception:
            model_size = os.environ.get("WHISPER_MODEL_SIZE", "small")
            local_files_only = os.environ.get("WHISPER_LOCAL_FILES_ONLY", "False").lower() in ("true", "1", "yes")

        print(f"[Whisper] Chargement du modèle '{model_size}' sur CPU (int8) (local_files_only={local_files_only})...")
        _model = WhisperModel(model_size, device="cpu", compute_type="int8", local_files_only=local_files_only)
        print("[Whisper] Modèle prêt.")
    return _model


def convert_to_wav_16k_mono(input_path):
    """
    Convertit un fichier audio en WAV PCM 16-bit, 16kHz, mono avec FFmpeg.
    Retourne le chemin du fichier converti, ou le chemin original si la conversion échoue.
    """
    output_path = input_path + ".converted.wav"
    try:
        command = [
            "ffmpeg",
            "-y",
            "-i", input_path,
            "-ar", "16000",
            "-ac", "1",
            "-c:a", "pcm_s16le",
            output_path
        ]
        # Exécution silencieuse de FFmpeg
        subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
        print(f"[FFmpeg] Conversion réussie : {output_path}")
        return output_path, True
    except FileNotFoundError:
        print("[FFmpeg] FFmpeg n'a pas été trouvé dans le PATH. Utilisation directe du fichier original.")
        return input_path, False
    except Exception as e:
        print(f"[FFmpeg] Échec de la conversion audio avec FFmpeg ({e}). Utilisation directe du fichier original.")
        return input_path, False


def transcribe_audio(file_path):
    """
    Transcrit un fichier audio avec faster-whisper.
    """
    converted_path = None
    is_converted = False
    try:
        # 1. Conversion préalable en WAV 16kHz mono (optimise drastiquement la précision et compatibilité)
        converted_path, is_converted = convert_to_wav_16k_mono(file_path)

        # 2. Récupération du modèle unique
        model = get_model()

        # 3. Récupération de l'initial_prompt et du beam_size depuis la configuration
        initial_prompt = None
        beam_size = 5
        try:
            if current_app:
                initial_prompt = current_app.config.get("WHISPER_INITIAL_PROMPT")
                beam_size = current_app.config.get("WHISPER_BEAM_SIZE", 5)
            else:
                initial_prompt = Config.WHISPER_INITIAL_PROMPT
                beam_size = Config.WHISPER_BEAM_SIZE
        except Exception:
            initial_prompt = os.environ.get("WHISPER_INITIAL_PROMPT", "wix mic group, MIC CommandVision, chatbot, commandes, KPI")
            beam_size = int(os.environ.get("WHISPER_BEAM_SIZE", 5))

        # 4. Transcription avec les paramètres d'optimisation et la langue française
        segments, _ = model.transcribe(
            converted_path,
            language="fr",
            beam_size=beam_size,
            vad_filter=True,
            word_timestamps=False,
            condition_on_previous_text=False,
            initial_prompt=initial_prompt,
        )
        
        # Consommer le générateur de segments et joindre le texte
        transcribed_text = " ".join(seg.text for seg in segments).strip()
        return transcribed_text
    except Exception as e:
        raise Exception(f"Erreur de transcription faster-whisper : {str(e)}")
    finally:
        # 5. Nettoyer le fichier converti s'il a été généré
        if is_converted and converted_path and os.path.exists(converted_path):
            try:
                os.remove(converted_path)
            except Exception as cleanup_err:
                print(f"[Transcription] Erreur lors de la suppression de l'audio converti ({converted_path}) : {cleanup_err}")
