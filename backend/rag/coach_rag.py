"""
Fournit les fonctions utilitaires du moteur conversationnel RAG d’EDUCARE.
Gère l’identification des demandes d’exercices, la sélection des contenus pertinents,
le nettoyage des réponses générées et la gestion des sources pédagogiques.
"""

from __future__ import annotations

import re
from typing import Any, Dict, List, Tuple


def detect_exercise_request(user_text: str) -> bool:
    lowered = (user_text or "").lower()

    exercise_keywords = (
        "exercice",
        "exercices",
        "série",
        "serie",
        "séries",
        "series",
        "consigne",
        "énoncé",
        "enonce",
        "tp",
        "labo",
        "lab",
        "devoir",
        "question",
        "indice",
        "hint",
        "corrigé",
        "correction",
        "vrai ou faux",
        "choix multiples",
        "qcm",
        "complète",
        "completer",
        "compléter",
        "commenter un code",
    )

    return any(keyword in lowered for keyword in exercise_keywords)


def prioritize_hits(
    hits: List[Dict[str, Any]],
    is_exercise_request: bool,
    exo_first_k: int = 3,
    cours_first_k: int = 3,
    secondary_k: int = 2,
) -> Tuple[List[Dict[str, Any]], bool]:
    exercise_hits = [
        hit
        for hit in hits
        if hit.get("metadata", {}).get("corpus") == "exercices"
    ]

    course_hits = [
        hit
        for hit in hits
        if hit.get("metadata", {}).get("corpus") != "exercices"
    ]

    has_exercises = len(exercise_hits) > 0

    if is_exercise_request:
        selected_hits = exercise_hits[:exo_first_k] + course_hits[:secondary_k]
    else:
        selected_hits = course_hits[:cours_first_k]

    if not selected_hits:
        selected_hits = hits

    return selected_hits, has_exercises


def clip(text: str, max_chars: int = 1400) -> str:
    if not text:
        return ""

    cleaned_text = text.strip()

    if len(cleaned_text) <= max_chars:
        return cleaned_text

    return cleaned_text[:max_chars] + "…"


def clean_meta_phrases(text: str) -> str:
    if not text:
        return ""

    patterns = [
        r"(?i)^selon les documents.*",
        r"(?i)^selon le contexte fourni.*",
        r"(?i)^d'après les extraits fournis.*",
    ]

    cleaned = text.strip()

    for pattern in patterns:
        cleaned = re.sub(pattern, "", cleaned).strip()

    return cleaned


def clean_opening_phrases(text: str) -> str:
    if not text:
        return ""

    patterns = [
        r"(?i)^bien sûr[,!\s]*",
        r"(?i)^certainement[,!\s]*",
        r"(?i)^voici ce que j'ai trouvé[,:\s-]*",
    ]

    cleaned = text.strip()

    for pattern in patterns:
        cleaned = re.sub(pattern, "", cleaned).strip()

    return cleaned


def build_sources_text(hits: List[Dict[str, Any]]) -> str:
    sources: List[str] = []
    seen_sources = set()

    for hit in hits:
        source = hit.get("metadata", {}).get("source", "").strip()

        if source and source not in seen_sources:
            seen_sources.add(source)
            sources.append(source)

    if not sources:
        return ""

    return "Ressources pédagogiques consultées :\n" + "\n".join(
        f"- {source}" for source in sources[:2]
    )
