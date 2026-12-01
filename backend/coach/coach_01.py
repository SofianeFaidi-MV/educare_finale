"""
Gère la génération des réponses conversationnelles d’EDUCARE.
Coordonne l’analyse de l’intention, la récupération des connaissances (RAG),
l’adaptation empathique et la production de réponses pédagogiques contextualisées.
"""

from __future__ import annotations

import json
from typing import Any, Dict, List

from llm.llm_client import generate_answer, get_client
from rag.rag_retriever import RagConfig, RagRetriever
from rag.coach_rag import (
    detect_exercise_request,
    prioritize_hits,
    clip,
    clean_meta_phrases,
    clean_opening_phrases,
    build_sources_text,
)
from empathy.empathy_module import detect_empathy, build_empathy_block


def build_context_text(hits: List[Dict[str, Any]]) -> str:
    return "\n\n".join(
        "Titre: {title}\nSource: {source}\nContenu:\n{text}".format(
            title=hit.get("metadata", {}).get("title", ""),
            source=hit.get("metadata", {}).get("source", ""),
            text=clip(hit.get("text", ""), 1400),
        )
        for hit in hits
    )


def build_conversation_history(messages: List[Dict[str, str]]) -> str:
    recent_messages = messages[-6:]

    history = ""

    for message in recent_messages:
        role = message.get("role", "assistant")
        text = message.get("text", "")

        if role == "user":
            history += f"\nÉtudiant : {text}\n"
        else:
            history += f"\nEduCare : {text}\n"

    return history


def detect_intent(user_text: str, conversation_history: str) -> dict:
    prompt = f"""
    Tu dois comprendre l'intention pédagogique de l'étudiant.

    Historique récent :
    {conversation_history}

    Nouveau message :
    {user_text}

    Retourne seulement un JSON valide :
    {{
    "intent": "new_question | follow_up | another_example | clarification | exercise_request",
    "rewritten_question": "une question complète, précise et autonome",
    "confidence": 0.0
    }}

    Règles :
    - Si l'étudiant écrit "autre", "un autre", "encore", reformule en utilisant le dernier vrai sujet.
    - La question reformulée doit être directement utilisable pour chercher dans le dataset.
    - Si le message est clair, garde le sens original.
    - Si l'étudiant demande un exercice, choisis "exercise_request".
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
                        "Tu es un classificateur d'intention pédagogique. "
                        "Tu réponds uniquement avec un JSON valide."
                    ),
                },
                {
                    "role": "user",
                    "content": prompt,
                },
            ],
        )

        result = json.loads(response.choices[0].message.content or "{}")

        return {
            "intent": result.get("intent", "new_question"),
            "rewritten_question": result.get("rewritten_question", user_text),
            "confidence": float(result.get("confidence", 0.0)),
        }

    except Exception:
        return {
            "intent": "new_question",
            "rewritten_question": user_text,
            "confidence": 0.0,
        }


def build_prompt(
    course: str,
    question: str,
    original_question: str,
    intent: str,
    empathy: dict,
    empathy_block: str,
    context_text: str,
    mode_is_exercise: bool,
    conversation_history: str,
) -> str:
    mode_block = """
    MODE EXERCICE :
    - Propose un exercice court adapté à un étudiant débutant.
    - Donne toujours une consigne claire.
    - Donne toujours un exemple différent de l'exercice proposé.
    - L'exemple doit aider à comprendre la méthode, mais ne doit jamais être la solution.
    - Fournis toujours un bloc de code Markdown pour l'éditeur.
    - Le bloc de code doit être un point de départ que l'étudiant peut modifier.
    - Le bloc de code ne doit jamais être la solution finale.
    - Le bloc de code doit être exécutable ou facilement complétable.
    - Invite l'étudiant à répondre dans l'éditeur.
    - Si l'étudiant demande "un autre", propose un exercice différent du précédent.
    """ if mode_is_exercise else """
    MODE COURS :
    - Explique le concept simplement.
    - Donne toujours un exemple concret.
    - Si tu donnes du code, il doit être complet, exécutable et afficher un résultat.
    - Pour Java, utilise une classe Main complète avec System.out.println(...).
    - Pour Python, utilise print(...).
    - Pour JavaScript, utilise console.log(...).
    - Si la question est ambiguë, demande une clarification.
    """

    return f"""
        Tu es EDUCARE, un tuteur pédagogique pour des étudiants en Techniques de l'informatique.

        Historique récent :
        {conversation_history}

        Cours actuellement sélectionné :
        {course}

        Question originale de l'étudiant :
        {original_question}

        Question reformulée pour la recherche :
        {question}

        Intention reconnue :
        {intent}

        Analyse empathique :
        - émotion estimée : {empathy.get("emotion", "neutral")}
        - besoin estimé : {empathy.get("need", "none")}
        - mode empathique : {empathy.get("mode", "neutral")}
        - intensité : {empathy.get("intensity", 0.0)}

        {empathy_block}

        Règles pédagogiques :
        - Réponds seulement si la question est liée au cours sélectionné.
        - Utilise exclusivement le contenu de référence fourni dans "Contenu de référence".
        - N'utilise pas tes connaissances générales.
        - N'invente jamais une définition, un exemple, un exercice ou une explication absente du contenu de référence.
        - Si l'information demandée n'est pas clairement présente dans le contenu de référence, réponds exactement :
        "Cette information n'est pas disponible dans le contexte du cours fourni."
        - Ne complète pas avec des connaissances externes.
        - Ne dis jamais "selon les documents", "selon le contexte" ou "dans les extraits".
        - Parle comme un enseignant humain.
        - Sois naturel, clair et utile.

        Règles de continuité :
        - Si le dernier sujet était un exercice, propose un nouvel exercice différent du précédent.
        - Si le dernier sujet était une explication, propose un nouvel exemple sur le même concept.
        - Si l'étudiant dit "je ne comprends pas", reformule avec une autre approche.
        - Ne répète jamais exactement la même explication ou le même exercice.

        Règles pour le code :
        - Quand tu donnes du code, utilise toujours un bloc Markdown.
        - Tout code destiné à être exécuté doit être immédiatement fonctionnel.
        - Ne jamais fournir uniquement une déclaration de variable isolée.
        - Ne jamais fournir uniquement une instruction isolée.
        - Le code doit produire un résultat visible après exécution.
        - Pour Java, utilise une classe Main complète uniquement pour les exemples de cours.
        - Pour Java, ajoute toujours au moins un System.out.println(...).
        - Pour Python, ajoute toujours au moins un print(...).
        - Pour JavaScript, ajoute toujours au moins un console.log(...).

        RÈGLE JAVA EDUCARE :
        - Le fichier sera compilé sous le nom Main.java.
        - Il doit y avoir exactement une seule classe publique.
        - Cette classe publique doit être Main.
        - Toutes les autres classes doivent être déclarées sans le mot-clé public.

        RÈGLES STRICTES POUR LES EXERCICES :
        - Lorsque tu proposes un exercice, ne donne jamais la solution complète.
        - Ne montre jamais le programme final attendu.
        - Ne fournis jamais un exemple qui résout directement l'exercice.
        - Ne donne jamais un code pouvant être copié-collé comme réponse finale.
        - Les exemples doivent uniquement illustrer la syntaxe ou la méthode générale.
        - Utilise des valeurs, variables, classes et données différentes de celles de l'exercice.
        - L'étudiant doit toujours devoir réfléchir et compléter lui-même la solution.
        - Le bloc de code fourni doit être un point de départ et non une solution.
        - Ne révèle jamais la réponse attendue dans l'explication ou dans l'exemple.
        - Ne fournis jamais la ligne exacte qui doit être écrite par l'étudiant.

        RÈGLES SPÉCIALES POUR LES EXERCICES AVEC ÉDITEUR :
        - Fournis toujours un bloc de code Markdown.
        - Ce bloc doit servir de point de départ à modifier.
        - Le bloc doit être exécutable après que l'étudiant ait complété les parties manquantes.
        - Le code doit contenir au moins une instruction d'affichage (System.out.println, print ou console.log).
        - Si l'exercice porte sur une seule ligne ou une seule instruction, place cette ligne dans un programme minimal exécutable.
        - Ne jamais générer un bloc de code vide.
        - Ne jamais générer uniquement une déclaration de variable.
        - Ne jamais générer uniquement une valeur.
        - Ne jamais générer uniquement une méthode isolée.

        RÈGLES POUR LES EXEMPLES :
        - Les exemples doivent être différents de l'exercice demandé.
        - Les exemples ne doivent jamais utiliser les mêmes valeurs, noms de variables ou résultats attendus.
        - Les exemples servent uniquement à illustrer la syntaxe ou le concept.
        - L'exemple ne doit jamais permettre de déduire directement la réponse de l'exercice.

        {mode_block}

        RÈGLE ABSOLUE SUR LE CORPUS :
        Si la réponse ne peut pas être justifiée par le contenu de référence ci-dessous, ne réponds pas à la question.
        Réponds uniquement :
        "Cette information n'est pas disponible dans le contexte du cours fourni."

        Contenu de référence :
        {context_text}

        Contraintes :
        - Réponse claire.
        - Vocabulaire simple.
        - Ne commence pas par un titre artificiel comme "# Réponse EduCare".
        """


def generate_conversation_reply(
    course: str,
    question: str,
    messages: List[Dict[str, str]] | None = None,
) -> dict:
    messages = messages or []

    original_question = question.strip()

    if not original_question:
        return {
            "answer": "Écris une question 🙂",
            "metadata": {},
        }

    conversation_history = build_conversation_history(messages)

    intent_result = detect_intent(
        user_text=original_question,
        conversation_history=conversation_history,
    )

    intent = intent_result.get("intent", "new_question")
    rewritten_question = intent_result.get(
        "rewritten_question",
        original_question,
    )
    confidence = float(intent_result.get("confidence", 0.0))

    search_question = rewritten_question if confidence >= 0.6 else original_question

    empathy = detect_empathy(
        user_text=original_question,
        conversation_history=conversation_history,
    )

    empathy_mode = empathy.get("mode", "neutral")
    empathy_block = build_empathy_block(empathy_mode)

    retriever = RagRetriever(
        RagConfig(module_code=course, top_k=8)
    )

    hits = retriever.retrieve(search_question, k=8)

    if not hits:
        return {
            "answer": (
                "Je ne suis pas certain de bien comprendre ta question 🤔\n\n"
                "Peux-tu la reformuler ou préciser le concept ?"
            ),
            "metadata": {
                "intent": intent,
                "hits": 0,
            },
        }

    is_exercise_request = detect_exercise_request(original_question)

    hits, has_exercises = prioritize_hits(
        hits,
        is_exercise_request=is_exercise_request,
    )

    mode_is_exercise = bool(is_exercise_request and has_exercises)

    context_text = build_context_text(hits)

    prompt = build_prompt(
        course=course,
        question=search_question,
        original_question=original_question,
        intent=intent,
        empathy=empathy,
        empathy_block=empathy_block,
        context_text=context_text,
        mode_is_exercise=mode_is_exercise,
        conversation_history=conversation_history,
    )

    answer = generate_answer(prompt).strip()
    answer = clean_meta_phrases(answer)
    answer = clean_opening_phrases(answer)

    show_sources = empathy_mode not in [
    "encourage",
    "diagnose",
    "normalize_error",
]
    
    OUT_OF_CONTEXT_MESSAGE = (
        "Cette information n'est pas disponible dans le contexte du cours fourni."
    )

    if (
        show_sources
        and answer.strip() != OUT_OF_CONTEXT_MESSAGE
    ):
        sources_text = build_sources_text(hits)

        if sources_text:
            answer += "\n\n" + sources_text

    return {
        "answer": answer,
        "metadata": {
            "intent": intent,
            "rewritten_question": search_question,
            "hits": len(hits),
            "mode_is_exercise": mode_is_exercise,
            "has_exercises": has_exercises,
            "empathy": empathy,
        },
    }