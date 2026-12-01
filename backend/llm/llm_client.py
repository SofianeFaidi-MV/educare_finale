"""
Fournit l’accès aux services de génération de langage d’EDUCARE.
Gère la connexion au modèle d’IA et l’exécution des requêtes utilisées
par les modules conversationnels et pédagogiques.
"""

"""
Fournit l’accès aux services de génération de langage d’EDUCARE.
"""

import os
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI


# llm_client.py se trouve dans backend/llm/
# parents[1] correspond donc au dossier backend/
ENV_FILE = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(dotenv_path=ENV_FILE)


@lru_cache(maxsize=1)
def get_client() -> OpenAI:
    api_key = os.getenv("OPENAI_API_KEY")

    if not api_key:
        raise RuntimeError(
            f"OPENAI_API_KEY est absente. "
            f"Fichier recherché : {ENV_FILE}"
        )

    return OpenAI(api_key=api_key)


def generate_answer(prompt: str) -> str:
    client = get_client()

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        temperature=0.2,
        messages=[
            {
                "role": "system",
                "content": (
                    "Tu es EDUCARE, un tuteur pédagogique concis, "
                    "naturel et bienveillant pour des étudiants "
                    "en informatique."
                ),
            },
            {
                "role": "user",
                "content": prompt,
            },
        ],
    )

    return response.choices[0].message.content or ""