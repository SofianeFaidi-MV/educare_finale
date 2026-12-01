"""
Module d’adaptation empathique d’EDUCARE.
Identifie les émotions, les difficultés et les besoins de l’apprenant,
puis sélectionne les stratégies d’accompagnement pédagogique appropriées.
"""

from __future__ import annotations

import json

from llm.llm_client import get_client


def detect_empathy(
    user_text: str,
    conversation_history: str = "",
) -> dict:

    prompt = f"""
Analyse l'état cognitif et émotionnel de l'apprenant.

Historique :
{conversation_history}

Message :
{user_text}

Retourne uniquement un JSON valide :

{{
  "emotion": "neutral | confusion | frustration | stress | discouragement",
  "difficulty": "low | medium | high",
  "need": "none | clarification | guidance | encouragement | simplification | debugging_help",
  "mode": "neutral | clarify | diagnose | encourage | simplify | normalize_error",
  "intensity": 0.0
}}
"""

    try:
        client = get_client()

        response = client.chat.completions.create(
            model="gpt-4o-mini",
            temperature=0,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "Tu analyses l'état cognitif et émotionnel d'un étudiant. "
                        "Retourne uniquement un JSON valide."
                    ),
                },
                {
                    "role": "user",
                    "content": prompt,
                },
            ],
        )

        result = json.loads(
            response.choices[0].message.content
        )

        return {
            "emotion": result.get("emotion", "neutral"),
            "difficulty": result.get("difficulty", "low"),
            "need": result.get("need", "none"),
            "mode": result.get("mode", "neutral"),
            "intensity": float(
                result.get("intensity", 0.0)
            ),
        }

    except Exception:
        return {
            "emotion": "neutral",
            "difficulty": "low",
            "need": "none",
            "mode": "neutral",
            "intensity": 0.0,
        }

def build_empathy_block(empathy_mode: str) -> str:
    blocks = {
        "diagnose": """
ÉTAT DE L'APPRENANT :
L'apprenant semble bloqué ou ne sait plus quoi faire.

STRATÉGIE :
- Rassure brièvement si nécessaire.
- Ne commence pas systématiquement par "Je comprends".
- Identifie rapidement le point de blocage.
- Aide l'apprenant à préciser ce qui pose problème.
- Pose au maximum 3 questions simples.
- Passe rapidement à l'aide pédagogique.
""",

        "clarify": """
ÉTAT DE L'APPRENANT :
L'apprenant semble confus ou indique qu'il ne comprend pas.

STRATÉGIE :
- Réexplique avec une autre approche.
- Utilise des phrases courtes.
- Donne un exemple plus simple.
- Ne répète pas exactement l'explication précédente.
- Évite les formulations empathiques génériques répétitives.
""",

        "encourage": """
ÉTAT DE L'APPRENANT :
L'apprenant semble stressé ou découragé.

STRATÉGIE :
- Exprime de l'empathie de manière naturelle et brève.
- Ne commence pas systématiquement par "Je comprends".
- Varie les formulations d'une réponse à l'autre.
- Une seule phrase empathique suffit.
- Garde un ton calme et encourageant.
- Découpe la réponse en petites étapes.
- Passe rapidement à l'accompagnement pédagogique.
""",

        "simplify": """
ÉTAT DE L'APPRENANT :
L'apprenant demande une explication plus simple.

STRATÉGIE :
- Réduis la charge cognitive.
- Donne seulement les points essentiels.
- Utilise un vocabulaire simple.
- Privilégie des exemples concrets.
""",

        "normalize_error": """
ÉTAT DE L'APPRENANT :
L'apprenant rencontre une erreur ou semble frustré.

STRATÉGIE :
- Dédramatise l'erreur.
- Rappelle que les erreurs font partie de l'apprentissage.
- Ne commence pas systématiquement par "Je comprends".
- Concentre-toi rapidement sur l'analyse du problème.
- Demande le message d'erreur ou le code concerné.
- Guide l'apprenant étape par étape vers la solution.
""",
    }

    return blocks.get(empathy_mode, "")