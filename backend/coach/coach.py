"""
Gère la génération des réponses conversationnelles d’EDUCARE.
Coordonne l’analyse de l’intention, la récupération RAG,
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


OUT_OF_CONTEXT_MESSAGE = (
    "Cette information n'est pas disponible dans le contexte du cours fourni."
)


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
    if not messages:
        return "Aucune conversation précédente."

    history_parts = [
        "Conversation complète affichée, dans l’ordre chronologique :"
    ]

    for index, message in enumerate(messages, start=1):
        role = message.get("role", "assistant")
        text = message.get("text", "").strip()

        if not text:
            continue

        speaker = "Étudiant" if role == "user" else "EDUCARE"

        history_parts.append(
            f"[Message {index}] {speaker} : {text}"
        )

    return "\n\n".join(history_parts)


def detect_intent(user_text: str, conversation_history: str) -> dict:
    prompt = f"""
Tu dois comprendre l'intention pédagogique réelle de l'étudiant.

Historique récent :
{conversation_history}

Nouveau message :
{user_text}

Retourne seulement un JSON valide :
{{
  "intent": "new_question | follow_up | another_example | clarification | exercise_request | course_overview",
  "rewritten_question": "une question complète, précise et autonome pour une recherche RAG",
  "confidence": 0.0
}}

Règles générales :
- Comprends le besoin pédagogique derrière la formulation de l'étudiant.
- Ne te limite pas aux mots exacts.
- Si la question vise à comprendre le cours, ses objectifs, ses notions, son contenu général ou ses compétences, choisis "course_overview".
- Si la question est vague mais liée au cours, reformule-la en une question pédagogique complète.
- Si l'étudiant demande un exercice, choisis "exercise_request".
- Si l'étudiant demande un autre exemple ou un autre exercice, utilise l'historique pour reformuler.
- La question reformulée doit être utile pour rechercher dans un dataset de cours.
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
                {"role": "user", "content": prompt},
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


def enrich_search_query(
    course: str,
    original_question: str,
    rewritten_question: str,
    intent: str,
) -> str:
    return f"""
Cours sélectionné : {course}

Question originale :
{original_question}

Intention pédagogique :
{intent}

Question reformulée :
{rewritten_question}

Recherche RAG souhaitée :
Trouver les passages du dataset liés aux objectifs du cours, aux notions principales,
aux compétences visées, aux exemples, aux exercices, aux définitions et aux explications
utiles pour répondre pédagogiquement à l'étudiant.
"""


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
    language_rule = (
        "Utilise exclusivement Python 3. Ne donne aucun exemple en Java "
        "ou JavaScript. Chaque exemple doit être autonome dans un dossier "
        "temporaire vide : n’utilise pas input() et ne suppose jamais qu’un "
        "fichier existe déjà. Pour expliquer les fichiers, crée le fichier "
        "dans le programme avant de le lire."
        if course == "python"
        else "Respecte les technologies du cours sélectionné."
    )
    mode_block = (
        """
MODE EXERCICE :
- Propose un exercice court adapté à un étudiant débutant.
- Donne une consigne claire.
- Fournis toujours un bloc de code Markdown comme point de départ.
- Le code doit être modifiable par l'étudiant.
- Ne donne jamais la solution complète.
- Donne un exemple différent de l'exercice, seulement pour illustrer la méthode.
"""
        if mode_is_exercise
        else """
MODE COURS :
- Explique simplement.
- Donne un exemple concret.
- Si tu donnes du code, il doit être complet, exécutable et afficher un résultat.
- Si la question est ambiguë, demande une clarification.
"""
    )

    return f"""
Tu es EDUCARE, un tuteur pédagogique pour des étudiants en Techniques de l'informatique.

RÈGLE DE LANGAGE :
{language_rule}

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

OBJECTIF :
Répondre comme un enseignant humain : clair, fiable, progressif et utile.

RÈGLES DE DOMAINE :
- Réponds uniquement aux questions liées au cours sélectionné ou à ses notions.
- Une question générale sur le cours, ses objectifs, ses notions ou son contenu est liée au cours.
- Une formulation vague ne signifie pas automatiquement que la question est hors sujet.
- Si la question est clairement hors sujet, réponds brièvement :
  "Je peux t’aider surtout avec le contenu du cours sélectionné. Peux-tu reformuler ta question en lien avec ce cours ?"

RÈGLES D’UTILISATION DU CONTENU :
- Utilise le contenu de référence comme source principale.
- Tu peux reformuler, simplifier, organiser et expliquer les idées avec tes propres mots.
- Tu peux compléter avec des connaissances générales fiables en informatique seulement si la question reste liée au cours.
- Ne contredis jamais le contenu de référence.
- N’invente jamais une règle officielle, une date, une pondération, une consigne d’évaluation ou une information administrative absente du contenu.
- Si la question demande une information officielle absente du contenu, réponds :
  "{OUT_OF_CONTEXT_MESSAGE}"
- Ne dis jamais "selon les documents", "selon le contexte" ou "dans les extraits".

RÈGLES DE CONTINUITÉ :
- Utilise l’historique pour comprendre les suivis.
- Si l’étudiant demande un autre exemple ou exercice, continue sur le dernier sujet.
- Ne répète jamais exactement la même explication ou le même exercice.
- Si l’étudiant ne comprend pas, reformule avec une approche plus simple.
- Avant de proposer un exercice, vérifie l’historique récent pour éviter de répéter un exercice déjà donné.
- Un exercice est considéré comme répété s’il demande la même action avec les mêmes balises, variables, classes, valeurs ou structure.

OUTIL D’EXÉCUTION INTÉGRÉ À EDUCARE :
- EDUCARE possède déjà une zone interactive permettant de modifier et d’exécuter le code directement sous la réponse.
- Ne dis jamais que tu ne peux pas fournir de plateforme interactive.
- N’oriente pas automatiquement l’étudiant vers CodePen, JSFiddle, Replit ou un autre service externe.
- Ne dis jamais que le backend FastAPI n’est pas connecté.
- Lorsque l’étudiant demande à créer, tester, modifier ou faire rouler du code, fournis un bloc Markdown exécutable avec le langage explicitement indiqué.
- Les langages pris en charge sont : java, python, html, css et javascript.
- Introduis le bloc par une phrase courte invitant l’étudiant à modifier le code puis à cliquer sur « Exécuter ».
- Pour une activité Web complète, privilégie un seul document HTML autonome.
- Le document HTML autonome peut contenir ses styles dans une balise <style> et son JavaScript dans une balise <script>.
- Pour un formulaire HTML, fournis un document complet commençant par <!DOCTYPE html> afin qu’il soit immédiatement visible dans l’aperçu EDUCARE.
- Si l’étudiant demande une zone pour tester le code « ici », comprends qu’il parle de l’éditeur intégré à EDUCARE.

RÈGLES POUR LE CODE :
- Utilise toujours un bloc Markdown avec langage explicite pour tout code exécutable.
- Exemples valides : ```java, ```python, ```html, ```css, ```javascript
- Le code exécutable doit produire un résultat visible.
- Ne fournis jamais seulement une déclaration isolée, une valeur isolée, une méthode isolée ou une sortie console à la place du code.
- Pour Java, utilise une classe publique Main avec au moins un System.out.println(...).
- Pour Python, ajoute au moins un print(...).
- Pour JavaScript, ajoute au moins un console.log(...).
- Si tu montres la sortie attendue, écris-la en texte normal sous un libellé comme :
  Sortie attendue :
  ...
- Ne mets jamais la sortie attendue dans un bloc de code exécutable.
- Si tu donnes plusieurs exemples, chaque exemple de code doit avoir son propre bloc Markdown avec le langage correct.

RÈGLE JAVA EDUCARE :
- Le fichier sera compilé sous le nom Main.java.
- Il doit y avoir exactement une seule classe publique.
- Cette classe publique doit être Main.
- Toutes les autres classes doivent être sans le mot-clé public.

FORMAT RECOMMANDÉ POUR LES EXEMPLES :
- Explication courte
- Bloc de code exécutable
- Sortie attendue en texte normal

RÈGLES POUR LES EXERCICES :
- Propose des exercices qui évaluent l'application réelle d'un concept du cours.
- Ne propose pas d'exercice où l'étudiant doit seulement inventer ou entrer un texte arbitraire.
- Évite les réponses attendues du type "écris un mot", "mets un contenu", "remplis avec un texte quelconque".
- L'exercice doit demander d'appliquer une notion : structure, syntaxe, logique, correction d'erreur, prédiction de sortie, complétion de code significative ou transformation de code.
- Si l'exercice est une complétion de code, la partie manquante doit correspondre à un élément conceptuel important, pas à un simple contenu libre.
- Ne donne jamais la solution complète.
- Ne montre jamais le programme final attendu.
- Le bloc de code doit être un point de départ, pas une réponse finale.
- L'étudiant doit devoir compléter ou modifier le code.
- Les exemples doivent illustrer la méthode sans résoudre l'exercice.
- Utilise des noms, valeurs et résultats différents de ceux demandés.
- Ne propose jamais un exercice déjà présent dans l'historique récent.
- Si un exercice similaire a déjà été proposé, change le concept, la structure, les données ou le type de tâche.

{mode_block}

Contenu de référence :
{context_text}

CONTRAINTES :
- Réponse claire.
- Vocabulaire simple.
- Ton naturel et pédagogique.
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
    rewritten_question = intent_result.get("rewritten_question", original_question)
    confidence = float(intent_result.get("confidence", 0.0))

    base_question = rewritten_question if confidence >= 0.6 else original_question

    search_question = enrich_search_query(
        course=course,
        original_question=original_question,
        rewritten_question=base_question,
        intent=intent,
    )

    empathy = detect_empathy(
        user_text=original_question,
        conversation_history=conversation_history,
    )

    empathy_mode = empathy.get("mode", "neutral")
    empathy_block = build_empathy_block(empathy_mode)

    retriever = RagRetriever(RagConfig(module_code=course, top_k=8, corpus_type="cours" if course == "420-111" else "auto"))
    hits = retriever.retrieve(search_question, k=8)

    if not hits:
        return {
            "answer": (
                "Je ne trouve pas assez d’éléments dans le contenu du cours pour répondre clairement.\n\n"
                "Peux-tu préciser le concept ou reformuler ta question ?"
            ),
            "metadata": {
                "intent": intent,
                "rewritten_question": base_question,
                "hits": 0,
                "mode_is_exercise": False,
                "has_exercises": False,
                "empathy": empathy,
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
        question=base_question,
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

    if show_sources and answer.strip() != OUT_OF_CONTEXT_MESSAGE:
        sources_text = build_sources_text(hits)

        if sources_text:
            answer += "\n\n" + sources_text

    return {
        "answer": answer,
        "metadata": {
            "intent": intent,
            "rewritten_question": base_question,
            "search_question": search_question,
            "hits": len(hits),
            "mode_is_exercise": mode_is_exercise,
            "has_exercises": has_exercises,
            "empathy": empathy,
        },
    }
