import requests
import json
from typing import Generator

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "qwen2.5:3b"


def call_ollama(prompt: str, num_predict: int = 512) -> str:
    response = requests.post(
        OLLAMA_URL,
        json={
            "model": MODEL_NAME,
            "prompt": prompt,
            "stream": False,
            "options": {
                "temperature": 0.02,
                "top_p": 0.5,
                "num_predict": num_predict,
                "repeat_penalty": 1.15,
            },
        },
        timeout=300,
    )

    response.raise_for_status()
    return response.json()["response"].strip()


def stream_ollama(prompt: str, num_predict: int = 512) -> Generator[str, None, None]:
    response = requests.post(
        OLLAMA_URL,
        json={
            "model": MODEL_NAME,
            "prompt": prompt,
            "stream": True,
            "options": {
                "temperature": 0.02,
                "top_p": 0.5,
                "num_predict": num_predict,
                "repeat_penalty": 1.15,
            },
        },
        stream=True,
        timeout=300,
    )

    response.raise_for_status()
    for line in response.iter_lines():
        if line:
            data = json.loads(line)
            chunk = data.get("response", "")
            if chunk:
                yield chunk