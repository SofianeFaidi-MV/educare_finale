"""
Gère les parcours d’apprentissage d’EDUCARE.
Coordonne la génération des contenus pédagogiques, des activités d’évaluation
et la correction des réponses tout au long de la progression de l’apprenant.
"""

from __future__ import annotations

import json
import re
from typing import Optional

from rag.course_sequences import COURSE_SEQUENCES
from rag.rag_retriever import RagConfig, RagRetriever
from llm.llm_client import get_client
from learning.fixed_question_bank import get_fixed_questions
from learning.concept_elements import get_concept_elements


# ==========================================================
# UTILS
# ==========================================================


def normalize_text(text: str) -> str:
    return " ".join(str(text or "").strip().lower().split())



def normalize_code_gap_answer(text: str) -> str:
    """
    Normalise la présentation du code sans modifier sa signification.

    Conserve :
    - les opérateurs <, >, <= et >=;
    - les balises HTML;
    - la casse;
    - les espaces situés dans une chaîne de caractères.
    """
    text = str(text or "").strip()

    # Retirer une éventuelle clôture Markdown.
    text = re.sub(
        r"^```(?:java|javascript|js|html|css)?\s*",
        "",
        text,
        flags=re.IGNORECASE,
    )
    text = re.sub(r"\s*```$", "", text)

    # Retirer les apostrophes inversées entourant une réponse courte.
    text = text.strip().strip("`").strip()

    result = []
    quote = None
    escaped = False

    for character in text:
        if quote is not None:
            result.append(character)

            if escaped:
                escaped = False
            elif character == "\\":
                escaped = True
            elif character == quote:
                quote = None

            continue

        if character in {'"', "'"}:
            quote = character
            result.append(character)
        elif not character.isspace():
            result.append(character)

    return "".join(result).strip()

def get_code_gap_variants(text: str) -> set[str]:
    normalized = normalize_code_gap_answer(text)
    variants = {normalized}

    # Accepter la présence ou l’absence du point-virgule final.
    if normalized.endswith(";"):
        variants.add(normalized[:-1])
    elif normalized:
        variants.add(normalized + ";")

    # Accepter une chaîne avec ou sans guillemets lorsque seul
    # le contenu du trou est demandé.
    for value in list(variants):
        if (
            len(value) >= 2
            and value[0] == value[-1]
            and value[0] in {'"', "'"}
        ):
            variants.add(value[1:-1])

    # Accepter la ligne complète ou seulement la partie située
    # à droite d’une affectation simple.
    assignment = re.search(
        r"(?<![=!<>])=(?!=)(.+)$",
        normalized,
    )

    if assignment:
        right_side = assignment.group(1).strip()

        if right_side.endswith(";"):
            right_side = right_side[:-1]

        variants.add(right_side)

        if (
            len(right_side) >= 2
            and right_side[0] == right_side[-1]
            and right_side[0] in {'"', "'"}
        ):
            variants.add(right_side[1:-1])

    return {value for value in variants if value != ""}


def code_gap_answers_are_equivalent(
    expected_answer: str,
    user_answer: str,
) -> bool:
    expected_variants = get_code_gap_variants(expected_answer)
    user_variants = get_code_gap_variants(user_answer)

    return bool(expected_variants.intersection(user_variants))


def is_valid_html_href_answer(value: str) -> bool:
    """Vérifie qu'une réponse courte constitue une cible href valide."""
    value = normalize_code_gap_answer(value).strip().strip('"\'')

    if not value or any(character in value for character in {'"', "'", "<", ">"}):
        return False

    return bool(
        re.fullmatch(
            r"(?:"
            r"https?://[^\s]+|"
            r"mailto:[^\s@]+@[^\s@]+|"
            r"tel:\+?[0-9(). -]+|"
            r"#[A-Za-z][\w-]*|"
            r"(?:\.{0,2}/)?[A-Za-z0-9_./-]+(?:\?[A-Za-z0-9_=&%.-]+)?"
            r")",
            value,
            flags=re.IGNORECASE,
        )
    )


def get_concept_label(
    concept_key: str,
    module_code: str,
) -> str:
    sequence = COURSE_SEQUENCES.get(module_code, [])

    for item in sequence:
        if item.get("key") == concept_key:
            return item.get("title", concept_key)

    return concept_key.replace("_", " ").strip()



def get_concept_keywords(concept_key: str) -> list[str]:
    keywords_by_concept = {
        "variables": ["variable", "valeur", "int", "string", "double", "boolean"],
        "affichage": ["affichage", "println", "print", "console", "sortie", "afficher"],
        "conditions": ["if", "else", "condition", "vrai", "faux", "test"],
        "comparaison": ["compar", "==", "!=", "<", ">", "<=", ">=", "egal", "diff", "superieur", "inferieur"],
        "boucles": ["boucle", "for", "while", "iteration", "repete", "repeter"],
        "fonctions": ["fonction", "methode", "parametre", "retour", "appel"],
        "algorithmes": ["algorithme", "etape", "logique", "sequence", "instruction"],
        "classes_objets": ["classe", "objet", "instance", "constructeur", "new"],
        "attributs_methodes": ["attribut", "methode", "champ", "propriete"],
        "constructeurs": ["constructeur", "new", "initialiser", "instance"],
        "encapsulation": ["encapsulation", "private", "public", "getter", "setter"],
        "heritage": ["heritage", "extends", "parent", "enfant", "super"],
        "polymorphisme": ["polymorphisme", "override", "surcharge", "methode"],
        "abstraction": ["abstraction", "abstract", "contrat", "classe abstraite"],
        "interfaces": ["interface", "implements", "contrat", "methode"],
        "html": ["html", "page", "balise", "doctype", "body"],
        "balises": ["balise", "<h1>", "<p>", "<div>", "<a>"],
        "liens_images": ["lien", "image", "href", "src", "img", "a"],
        "css": ["css", "style", "couleur", "selecteur", "propriete"],
        "mise_en_page": ["mise en page", "layout", "flex", "grid", "margin", "padding"],
        "responsive": ["responsive", "media", "mobile", "ecran", "adaptatif"],
    }

    return keywords_by_concept.get(concept_key, [concept_key.replace("_", " ")])



def question_matches_concept(item: dict, concept_key: str, concept_label: str) -> bool:
    question_text = " ".join(
        [
            str(item.get("question", "") or ""),
            str(item.get("starter_code", "") or ""),
            str(item.get("explanation", "") or ""),
            " ".join(str(choice) for choice in item.get("choices", []) or []),
        ]
    ).lower()

    keywords = [word.lower() for word in get_concept_keywords(concept_key)]
    label_words = [
        word.strip().lower()
        for word in concept_label.replace("_", " ").split()
        if len(word.strip()) >= 3
    ]

    return any(keyword in question_text for keyword in keywords + label_words)


# ==========================================================
# LEARNING SEQUENCE
# ==========================================================


def build_learning_sequence(
    concept_key: str,
    module_code: str,
) -> Optional[dict]:

    sequence = COURSE_SEQUENCES.get(module_code, [])

    for item in sequence:
        if item.get("key") == concept_key:
            return {
                "course": module_code,
                "concept_key": concept_key,
                "title": item.get("title", concept_key),
                "description": item.get("description", ""),
                "phase": "teach",
                "step_index": 0,
                "score": 0.0,
                "completed": False,
                "questions": [],
                "items": [],
            }

    return None


# ==========================================================
# JSON PARSER
# ==========================================================


def safe_parse_questions_json(raw: str):

    raw = raw.strip()

    if raw.startswith("```"):
        raw = re.sub(r"^```json\s*", "", raw)
        raw = re.sub(r"^```\s*", "", raw)
        raw = re.sub(r"\s*```$", "", raw)

    try:
        data = json.loads(raw)
    except Exception:
        return None

    questions = data.get("questions") or data.get("items")

    if not isinstance(questions, list):
        return None

    if len(questions) != 3:
        return None

    return questions



def build_safe_fallback_question(concept_key: str, concept_label: str, item_type: str) -> dict:
    if concept_key == "comparaison":
        if item_type == "mcq":
            return {
                "type": "mcq",
                "question": "Quel opérateur permet de vérifier si deux valeurs sont égales en Java ?",
                "choices": ["==", "=", "+"],
                "expected_answer": "==",
                "hint": "Cherche l’opérateur de comparaison d’égalité, pas l’affectation.",
                "grading_mode": "exact",
                "explanation": "`==` sert à comparer deux valeurs, tandis que `=` sert à affecter une valeur.",
            }
        if item_type == "true_false":
            return {
                "type": "true_false",
                "question": "L’expression `5 > 3` renvoie `true` en Java.",
                "expected_answer": "vrai",
                "hint": "Observe si 5 est supérieur à 3.",
                "grading_mode": "exact",
                "explanation": "L’opérateur `>` vérifie si la valeur de gauche est supérieure à celle de droite.",
            }
        return {
            "type": "code_gap",
            "question": "Complète le code pour vérifier si `a` est égal à `b`.",
            "starter_code": "boolean memeValeur = (a ___ b);",
            "expected_answer": "==",
            "grading_mode": "exact",
            "language": "java",
            "hint": "Utilise l’opérateur d’égalité.",
            "explanation": "Pour comparer deux valeurs en Java, on utilise `==`.",
        }

    if item_type == "mcq":
        return {
            "type": "mcq",
            "question": f"Quelle affirmation correspond le mieux au concept {concept_label} ?",
            "choices": [
                f"Cette proposition est liée à {concept_label}.",
                "Cette proposition parle d’un autre concept.",
                "Cette proposition ne concerne pas la programmation.",
            ],
            "expected_answer": f"Cette proposition est liée à {concept_label}.",
            "hint": "Relis la définition principale du concept.",
            "grading_mode": "exact",
            "explanation": f"La bonne réponse doit rester liée au concept {concept_label}.",
        }

    if item_type == "true_false":
        return {
            "type": "true_false",
            "question": f"Cette affirmation est liée au concept {concept_label}.",
            "expected_answer": "vrai",
            "hint": "Vérifie si l’énoncé parle bien du concept étudié.",
            "grading_mode": "exact",
            "explanation": f"L’exercice doit rester centré sur {concept_label}.",
        }

    return {
        "type": "code_gap",
        "question": f"Complète le code pour illustrer le concept {concept_label}.",
        "starter_code": 'System.out.println("___");',
        "expected_answer": "Bonjour",
        "grading_mode": "llm",
        "language": "java",
        "hint": "Complète seulement la partie manquante.",
        "explanation": "Il faut compléter uniquement le trou demandé.",
    }



def sanitize_generated_questions(
    questions: list,
    concept_key: str,
    concept_label: str,
    module_code: str,
) -> list:
    """
    Valide les trois questions générées.

    Retourne une liste vide dès qu'une question est invalide.
    Le générateur pourra alors demander une nouvelle série au LLM.
    """
    if not isinstance(questions, list) or len(questions) != 3:
        return []

    expected_types = [
        "mcq",
        "true_false",
        "code_gap",
    ]

    allowed_languages_by_course = {
        "420-111": {"java"},
        "420-210": {"java"},
        "420-112": {
            "html",
            "css",
            "javascript",
        },
        "python": {"python"},
    }

    allowed_languages = allowed_languages_by_course.get(
        module_code,
        {"text"},
    )

    sanitized = []

    for index, item_type in enumerate(expected_types):
        item = questions[index]

        if not isinstance(item, dict):
            return []

        if item.get("type") != item_type:
            return []

        question = str(
            item.get("question", "") or ""
        ).strip()

        expected_answer = str(
            item.get("expected_answer", "") or ""
        ).strip()

        hint = str(
            item.get("hint", "") or ""
        ).strip()

        explanation = str(
            item.get("explanation", "") or ""
        ).strip()

        if len(question) < 15:
            return []

        if not expected_answer:
            return []

        if not hint:
            return []

        if not explanation:
            return []

        # Le prompt et le contexte RAG imposent déjà le concept. Cette
        # vérification lexicale ne doit pas rejeter une question correcte
        # simplement parce qu'elle emploie un exemple concret ou un synonyme.
        if not question_matches_concept(
            item,
            concept_key,
            concept_label,
        ):
            print(
                "Avertissement : aucun mot-clé littéral trouvé pour ",
                f"{concept_key} dans la question {index + 1}.",
            )

        if item_type == "mcq":
            choices = item.get("choices")

            if not isinstance(choices, list):
                return []

            if len(choices) != 3:
                return []

            normalized_choices = [
                normalize_text(choice)
                for choice in choices
            ]

            if len(set(normalized_choices)) != 3:
                return []

            if (
                normalize_text(expected_answer)
                not in normalized_choices
            ):
                return []

            item["grading_mode"] = "exact"

        elif item_type == "true_false":
            normalized_answer = normalize_text(
                expected_answer
            )

            if normalized_answer not in {
                "vrai",
                "faux",
            }:
                return []

            forbidden_questions = {
                normalize_text(
                    f"Cette affirmation est liée au concept "
                    f"{concept_label}."
                ),
                normalize_text(
                    f"Cette affirmation concerne le concept "
                    f"{concept_label}."
                ),
            }

            if normalize_text(question) in forbidden_questions:
                return []

            item["expected_answer"] = normalized_answer
            item["grading_mode"] = "exact"

        elif item_type == "code_gap":
            starter_code = str(
                item.get("starter_code", "") or ""
            ).strip()

            language = str(
                item.get("language", "") or ""
            ).strip().lower()

            if starter_code.count("___") != 1:
                return []

            if language not in allowed_languages:
                return []

            if (
                normalize_code_gap_answer(starter_code)
                == normalize_code_gap_answer(expected_answer)
            ):
                return []

            # Une cible href possède de nombreuses valeurs syntaxiquement
            # valides. Pour permettre une correction exacte, la consigne doit
            # donc annoncer explicitement la valeur attendue.
            html_href_gap = re.search(
                r"href\s*=\s*([\"'])___\1",
                starter_code,
                flags=re.IGNORECASE,
            )

            if html_href_gap and normalize_text(expected_answer) not in normalize_text(question):
                return []

            # Interdire les chaînes Java entourées
            # d'apostrophes simples.
            if language == "java":
                invalid_java_string = re.search(
                    r"'[^'\n]{2,}'",
                    starter_code,
                )

                if invalid_java_string:
                    return []

                if "console.log" in starter_code:
                    return []

            # Interdire Java dans le cours Web.
            if module_code == "420-112":
                forbidden_web_code = (
                    "System.out.",
                    "public class ",
                    "String ",
                    "boolean ",
                )

                if any(
                    value in starter_code
                    for value in forbidden_web_code
                ):
                    return []

            # Interdire JavaScript dans les cours Java.
            if module_code in {"420-111", "420-210"}:
                forbidden_java_code = (
                    "console.log",
                    "let ",
                    "const ",
                    "document.",
                )

                if any(
                    value in starter_code
                    for value in forbidden_java_code
                ):
                    return []

            item["grading_mode"] = "exact"

        item["question"] = question
        item["hint"] = hint
        item["explanation"] = explanation

        sanitized.append(item)

    return sanitized


# ==========================================================
# GENERATION DES QUESTIONS (RAG + LLM)
# ==========================================================


def build_learning_sequence_from_rag(
    concept_key: str,
    module_code: str,
):
    """Construit la séquence avec la banque fixe du protocole pilote."""
    sequence = build_learning_sequence(
        concept_key,
        module_code,
    )

    if not sequence:
        return None

    questions = get_fixed_questions(module_code, concept_key)
    sequence["questions"] = questions
    sequence["items"] = questions
    return sequence


def get_course_profile(module_code: str) -> dict:
    course_profiles = {
        "420-111": {
            "title": "Introduction à la programmation",
            "technologies": "Java",
            "allowed_languages": ["java"],
            "instructions": (
                "Utilise uniquement du Java débutant. "
                "Les exercices peuvent porter sur les variables, "
                "l’affichage, les conditions, les comparaisons, "
                "les boucles et les méthodes simples."
            ),
        },
        "420-210": {
            "title": "Programmation orientée objet",
            "technologies": "Java orienté objet",
            "allowed_languages": ["java"],
            "instructions": (
                "Utilise uniquement du Java orienté objet. "
                "Les exercices peuvent porter sur les classes, les objets, "
                "les attributs, les méthodes, les constructeurs, "
                "l’encapsulation, l’héritage, le polymorphisme, "
                "l’abstraction et les interfaces."
            ),
        },
        "420-112": {
            "title": "Création de sites Web",
            "technologies": "HTML, CSS et JavaScript",
            "allowed_languages": [
                "html",
                "css",
                "javascript",
            ],
            "instructions": (
                "Utilise HTML pour la structure, CSS pour la présentation "
                "et JavaScript uniquement lorsque le concept le justifie. "
                "Ne génère jamais de code Java pour ce cours."
            ),
        },
        "python": {
            "title": "Programmation Python",
            "technologies": "Python 3",
            "allowed_languages": ["python"],
            "instructions": (
                "Utilise exclusivement Python 3. "
                "Ne produis jamais de syntaxe Java ou JavaScript. "
                "Respecte l’indentation et propose du code exécutable. "
                "Chaque exemple doit être autonome dans un répertoire "
                "temporaire vide : n’utilise jamais input() et ne lis jamais "
                "un fichier préexistant. Pour expliquer les fichiers, crée "
                "d’abord le fichier dans le programme avant de le lire."
            ),
        },
    }

    return course_profiles.get(
        module_code,
        {
            "title": module_code,
            "technologies": "programmation",
            "allowed_languages": ["text"],
            "instructions": (
                "Utilise uniquement les technologies présentes "
                "dans le contexte pédagogique."
            ),
        },
    )

def build_generated_learning_sequence_from_rag(
    concept_key: str,
    module_code: str,
):
    """Ancien générateur conservé pour une éventuelle version post-pilote."""
    sequence = build_learning_sequence(
        concept_key,
        module_code,
    )

    if not sequence:
        return None

    concept_label = get_concept_label(
        concept_key,
        module_code,
    )

    retriever = RagRetriever(
        RagConfig(
            module_code=module_code,
            top_k=6,
        )
    )

    hits = retriever.retrieve(
        f"{concept_label} cours exemples exercices",
        k=6,
    )

    context_text = "\n\n".join(
        hit.get("text", "").strip()
        for hit in hits[:4]
        if hit.get("text", "").strip()
    )

    course_profile = get_course_profile(module_code)

    allowed_languages = ", ".join(
        course_profile["allowed_languages"]
    )

    prompt = f"""
Tu es un expert en pédagogie informatique au niveau collégial.

COURS

Code : {module_code}
Titre : {course_profile["title"]}
Technologies : {course_profile["technologies"]}

CONCEPT À ÉVALUER

{concept_label}

CONSIGNES PROPRES AU COURS

{course_profile["instructions"]}

CONTEXTE PÉDAGOGIQUE AUTORISÉ

{context_text}

OBJECTIF

Crée exactement trois questions portant sur le concept
{concept_label} dans le cours {module_code}.

Les trois questions doivent mesurer trois compétences différentes :

1. comprendre le concept avec un QCM;
2. analyser une affirmation avec un vrai ou faux;
3. appliquer le concept avec un exercice code_gap.

Retourne uniquement un objet JSON valide dans ce format :

{{
  "questions": [
    {{
      "type": "mcq",
      "question": "...",
      "choices": ["...", "...", "..."],
      "expected_answer": "...",
      "hint": "...",
      "grading_mode": "exact",
      "explanation": "..."
    }},
    {{
      "type": "true_false",
      "question": "...",
      "expected_answer": "vrai",
      "hint": "...",
      "grading_mode": "exact",
      "explanation": "..."
    }},
    {{
      "type": "code_gap",
      "question": "...",
      "starter_code": "... ___ ...",
      "expected_answer": "...",
      "hint": "...",
      "grading_mode": "exact",
      "language": "...",
      "explanation": "..."
    }}
  ]
}}

RÈGLES GÉNÉRALES

- Les trois questions doivent être claires et adaptées aux débutants.
- Chaque question doit évaluer directement le concept
  {concept_label}.
- Les questions doivent respecter le contenu du cours
  {module_code}.
- Utilise uniquement les technologies autorisées pour ce cours.
- Toutes les informations nécessaires doivent être fournies.
- Chaque question doit avoir une seule réponse objectivement correcte.
- Ne demande jamais une opinion ou une réponse libre.
- Ne produis jamais une question générique ou tautologique.
- N’introduis pas de notion avancée qui n’est pas nécessaire.
- Les explications doivent justifier la réponse attendue.
- Les indices doivent aider sans révéler directement la réponse.
- Les trois questions ne doivent pas être des reformulations
  d’une même question.
- Les trois questions ne doivent pas utiliser le même exemple.
- Les réponses attendues ne doivent pas être identiques.

QUESTION 1 — QCM DE COMPRÉHENSION

- Présente une courte situation concrète liée au concept.
- Demande de choisir la meilleure solution, déclaration,
  instruction ou explication.
- Fournis exactement trois choix différents.
- Un seul choix doit être correct.
- expected_answer doit correspondre exactement à l’un des choix.
- Les deux mauvaises réponses doivent être plausibles.
- Évite les choix comme « toutes ces réponses » ou
  « aucune de ces réponses ».
- Le QCM ne doit pas demander la même chose que les deux
  questions suivantes.

QUESTION 2 — VRAI OU FAUX D’ANALYSE

- Présente une affirmation précise, une prédiction ou un court
  extrait de code.
- L’étudiant doit analyser si l’affirmation est correcte.
- Cible de préférence une erreur fréquente ou une confusion utile.
- expected_answer doit être exactement "vrai" ou "faux".
- L’explication doit indiquer pourquoi l’affirmation est vraie
  ou fausse.
- Ne reformule pas la question du QCM.
- N’utilise pas le même exemple que dans le QCM.

QUESTION 3 — CODE_GAP D’APPLICATION

- Présente une petite situation de programmation concrète.
- Demande à l’étudiant d’appliquer le concept.
- starter_code doit contenir exactement un seul marqueur ___.
- expected_answer doit contenir uniquement ce qui remplace ___.
- expected_answer ne doit jamais contenir toute la ligne de code.
- Utilise toujours grading_mode="exact".
- N’utilise jamais grading_mode="llm".
- language doit être l’une des valeurs suivantes :
  {allowed_languages}.
- Le code doit être syntaxiquement valide dans le langage indiqué.
- La réponse doit être déductible uniquement à partir de la question.
- Il doit exister une seule réponse objectivement correcte.
- Ne montre jamais la solution dans starter_code.
- N’utilise pas le même exemple que dans le QCM ou le vrai/faux.
- Ne demande jamais à l’étudiant d’inventer un nom, une valeur,
  une phrase, un message ou une couleur.
- Si la réponse est un nombre, indique ce nombre dans la question.
- Si la réponse est un texte, indique ce texte dans la question.
- Si la réponse est un mot-clé, une balise, une propriété ou un
  opérateur, décris précisément son rôle dans la question.
- Toute variable utilisée doit être déclarée dans starter_code ou
  explicitement présentée comme déjà déclarée dans la question.

RÈGLES POUR JAVA

- Utilise des guillemets doubles pour les chaînes de caractères.
- Utilise des apostrophes simples uniquement pour un caractère unique.
- Ne mélange jamais Java, JavaScript et Python.
- Termine les instructions par un point-virgule lorsque nécessaire.
- Utilise System.out.println pour l’affichage.
- Toute variable utilisée doit être déclarée ou décrite.
- Le code Java produit doit être syntaxiquement valide.

RÈGLES POUR HTML

- Utilise des balises ouvrantes et fermantes valides.
- Conserve les caractères < et >.
- Ne génère aucune instruction Java.
- Utilise uniquement des éléments reliés au concept demandé.
- Pour compléter href, indique textuellement dans la question la cible
  exacte attendue, par exemple https://exemple.com, index.html ou #contact.
- expected_answer doit être exactement cette cible et elle doit apparaître
  telle quelle dans la question.
- Ne demande jamais simplement un lien vers « l’accueil », « une page » ou
  « un site » sans fournir la cible exacte.

RÈGLES POUR CSS

- Utilise une syntaxe de la forme propriété: valeur;.
- Le sélecteur doit être visible dans starter_code ou dans la question.
- N’utilise pas de syntaxe Java ou Python.

RÈGLES POUR JAVASCRIPT

- Utilise let ou const pour déclarer une variable.
- Utilise console.log pour l’affichage.
- N’utilise jamais System.out.println.
- Ne mélange pas Java et JavaScript.

EXEMPLES INTERDITS

- Demander de stocker un nombre sans préciser ce nombre.
- Demander d’afficher un message sans préciser le message.
- Demander de choisir une couleur sans préciser la couleur.
- Demander de déclarer une variable sans préciser son type,
  son nom ou sa valeur.
- Demander de compléter le code pour simplement
  « illustrer le concept ».
- Utiliser une variable sans la déclarer ni la présenter.
- Utiliser des apostrophes simples pour une chaîne Java.
- Produire un code qui ne compile pas dans le langage indiqué.
- Produire trois variantes de la même question.
- Utiliser la même réponse attendue dans plusieurs questions.

RÈGLE PARTICULIÈRE POUR LES COMPARAISONS

Pour le concept comparaison, utilise obligatoirement au moins un
opérateur parmi ==, !=, <, >, <= ou >=.

VÉRIFICATION FINALE

STYLE PÉDAGOGIQUE OBLIGATOIRE

Les questions doivent ressembler à de petits problèmes concrets de programmation.
Privilégie l’observation, la compréhension et la complétion de code.
Évite les questions théoriques, génériques ou fondées uniquement sur une définition.

Question 1 — QCM de compréhension :
- Présente un court extrait de code complet.
- Demande de prévoir son résultat, sa sortie ou son comportement.
- Fournis exactement trois réponses plausibles.
- N’utilise pas « toutes ces réponses » ou « aucune de ces réponses ».

Question 2 — Vrai ou faux de diagnostic :
- Présente une instruction ou un extrait de code différent du QCM.
- Demande si le code est correct ou si son comportement est conforme à l’énoncé.
- Utilise une erreur fréquente ou une subtilité pédagogique utile.
- L’affirmation doit être compréhensible sans information implicite.

Question 3 — Application avec code_gap :
- Présente une nouvelle situation concrète.
- Demande de compléter exactement un élément du code.
- La valeur attendue doit être déterminée explicitement par la consigne.
- Le contexte, les variables et les valeurs doivent être différents des deux premières questions.

DIFFÉRENCIATION DES TROIS QUESTIONS

- Ne réutilise pas le même extrait de code.
- Ne réutilise pas les mêmes noms de variables.
- Ne réutilise pas les mêmes nombres ou valeurs.
- Ne pose pas trois fois la même question sous une forme différente.
- Lorsque le concept le permet, utilise des opérateurs ou constructions différents.
- Les trois questions doivent suivre cette progression :
  comprendre → diagnostiquer → appliquer.
- Les trois réponses correctes ne doivent pas être identiques.

Avant de retourner le JSON, vérifie silencieusement que :

- les trois questions portent réellement sur {concept_label};
- les trois questions respectent le cours {module_code};
- le QCM mesure la compréhension;
- le vrai ou faux mesure l’analyse;
- code_gap mesure l’application;
- les trois questions ne sont pas semblables;
- toutes les réponses sont déductibles;
- tous les extraits de code sont syntaxiquement valides;
- expected_answer correspond réellement à la bonne réponse;
- le JSON est valide.
"""

    try:
        client = get_client()
        last_error = "raison inconnue"

        # Une réponse d'un LLM peut exceptionnellement être mal formée.
        # Trois tentatives évitent de supprimer les exercices au premier rejet.
        for attempt in range(1, 4):
            retry_instruction = ""
            if attempt > 1:
                retry_instruction = (
                    "\n\nLa tentative précédente a été rejetée. "
                    "Génère une nouvelle série différente et vérifie "
                    "strictement les champs, les types et la syntaxe."
                )

            response = client.chat.completions.create(
                model="gpt-4o-mini",
                temperature=0.2,
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "Retourne uniquement du JSON valide. "
                            "Vérifie la syntaxe de chaque extrait de code. "
                            "Respecte strictement le cours, le concept et "
                            "le langage demandés. Les trois questions doivent "
                            "mesurer respectivement la compréhension, "
                            "l’analyse et l’application, sans répétition."
                        ),
                    },
                    {
                        "role": "user",
                        "content": prompt + retry_instruction,
                    },
                ],
            )

            raw = response.choices[0].message.content or ""
            print(
                f"\n### TENTATIVE {attempt}/3 — QUESTIONS BRUTES ###"
            )
            print(raw)

            parsed_questions = safe_parse_questions_json(raw)
            if not parsed_questions:
                last_error = "JSON absent, invalide ou différent de trois questions"
                continue

            questions = sanitize_generated_questions(
                parsed_questions,
                concept_key,
                concept_label,
                module_code,
            )

            if len(questions) != 3:
                last_error = "série rejetée par la validation pédagogique"
                continue

            sequence["questions"] = questions
            sequence["items"] = questions
            return sequence

        raise ValueError(
            "Impossible de produire trois exercices valides après "
            f"trois tentatives : {last_error}."
        )

    except Exception as error:
        print("\n### ERREUR PENDANT LA GÉNÉRATION DES QUESTIONS ###")
        print(type(error).__name__, str(error))
        # Ne jamais annoncer un démarrage réussi avec zéro exercice.
        raise RuntimeError(
            f"Génération des exercices impossible pour "
            f"{module_code}/{concept_key}."
        ) from error


# ==========================================================
# GENERATION DE L'EXPLICATION (RAG + LLM)
# ==========================================================


def render_teaching_block_from_rag(
    concept_key: str,
    module_code: str,
) -> str:
    concept_label = get_concept_label(concept_key, module_code)
    elements = get_concept_elements(module_code, concept_key)
    ordered_elements = "\n".join(
        f"{index + 1}. {element['title']}"
        for index, element in enumerate(elements)
    )

    retriever = RagRetriever(
        RagConfig(
            module_code=module_code,
            corpus_type="cours" if module_code == "420-111" else "auto",
            top_k=12,
        )
    )

    hits = retriever.retrieve(
        f"{concept_label} " + " ".join(element["title"] for element in elements),
        k=12,
    )

    context_text = "\n\n".join(
        hit.get("text", "").strip()
        for hit in hits[:10]
        if hit.get("text", "").strip()
    )

    if not context_text:
        return f"Je n’ai pas trouvé d’explication pour **{concept_label}**."

    course_profile = get_course_profile(module_code)
    prompt = f"""
Tu es un assistant pédagogique clair et concis.

Présente un aperçu court du concept suivant à un étudiant débutant :

{concept_label}

Utilise uniquement ce contenu :

{context_text}

RÈGLES TECHNIQUES DU COURS :

Respecte les technologies et les conventions du cours décrites dans le contenu fourni.

ÉLÉMENTS À COUVRIR, DANS CET ORDRE :

{ordered_elements}

CONSIGNES PÉDAGOGIQUES :

- Mentionne chacun des éléments ci-dessus, sans en omettre un seul.
- Respecte exactement leur ordre.
- Pour chaque élément, donne une explication courte de une ou deux phrases.
- Montre clairement comment les éléments appartiennent au même concept.
- N'ajoute pas d'élément absent de la liste ou du corpus.
- L'aperçu prépare directement aux trois exercices associés.

RÈGLE D'AFFICHAGE TRÈS IMPORTANTE :

Chaque terme technique rencontré dans l'explication doit être entouré de backticks Markdown.

Cela inclut notamment :

- types de données
- classes
- objets
- méthodes
- fonctions
- attributs
- variables
- mots réservés Java
- structures de contrôle
- balises HTML
- propriétés CSS
- concepts Web
- noms d'API

Exemples :

`String`
`substring()`
`ArrayList`
`int`
`double`
`for`
`while`
`if`
`switch`
`class`
`public`
`private`
`<h1>`
`<div>`
`<a>`
`color`
`display`
`flex`
`JSON`
`HTTP`

IMPORTANT :
Ne laisse jamais un terme technique apparaître sans backticks.

Structure obligatoire :

# Définition simple

# Éléments à maîtriser

Crée une sous-section numérotée pour chacun des éléments, dans l'ordre fourni.

# Mini exemple intégré

Donne un seul mini exemple qui relie les éléments entre eux.

Termine par :

Voici une première question pour vérifier ta compréhension.
"""

    client = get_client()

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        temperature=0.2,
        messages=[
            {
                "role": "system",
                "content": "Tu es un assistant pédagogique clair et concis.",
            },
            {
                "role": "user",
                "content": prompt,
            },
        ],
    )

    return response.choices[0].message.content.strip()



def render_detailed_teaching_block_from_rag(
    concept_key: str,
    module_code: str,
    element_key: str,
    detail_level: int = 1,
) -> str:
    concept_label = get_concept_label(concept_key, module_code)
    elements = get_concept_elements(module_code, concept_key)
    element = next(
        (item for item in elements if item["key"] == element_key),
        None,
    )

    if element is None:
        raise ValueError(
            f"Élément inconnu pour {module_code}/{concept_key}: {element_key}"
        )

    detail_level = max(1, min(int(detail_level), 5))

    retriever = RagRetriever(
        RagConfig(
            module_code=module_code,
            corpus_type="cours" if module_code == "420-111" else "auto",
            top_k=8,
        )
    )

    hits = retriever.retrieve(
        f"{concept_label} {element['title']} exemples erreurs fréquentes applications",
        k=8,
    )

    concept_words = [
        word.strip().lower().strip("`()[]{}.,;:")
        for word in (concept_label + " " + element["title"]).replace("_", " ").split()
        if len(word.strip()) >= 3
    ]

    filtered_hits = []
    for hit in hits:
        searchable_text = (
            hit.get("text", "")
            + " "
            + str(hit.get("metadata", {}).get("title", ""))
        ).lower()

        if any(word in searchable_text for word in concept_words):
            filtered_hits.append(hit)

    selected_hits = filtered_hits if filtered_hits else hits

    context_text = "\n\n".join(
        hit.get("text", "").strip()
        for hit in selected_hits[:6]
        if hit.get("text", "").strip()
    )

    if not context_text:
        return (
            f"Je n’ai pas trouvé davantage "
            f"d’informations spécifiques pour **{concept_label}**."
        )

    prompt = f"""
Tu es EduCare, coach pédagogique.

Concept :
{concept_label}

Élément actuel :
{element['title']}

Niveau d'approfondissement demandé : {detail_level}

Cours :
{module_code}

Contexte :
{context_text}

IMPORTANT :

- L'étudiant a déjà reçu un aperçu court de tous les éléments du concept.
- Approfondis uniquement l'élément actuel.
- Reste centré sur le concept : {concept_label}.
- N'anticipe pas les éléments suivants.
- Si certains passages du contexte sont plus larges, utilise seulement ce qui aide à approfondir ce concept.
- Pour un niveau supérieur à 1, propose une autre formulation et un autre exemple, sans répéter la réponse précédente.

Produis plutôt :

# {element['title']}

Explique cet élément progressivement et en détail.

# Exemple supplémentaire

Donne un exemple concret, complet et adapté au cours {module_code}.

# Erreur fréquente

Présente une erreur typique des étudiants.

# À retenir

Termine par deux ou trois points essentiels qui aideront l'étudiant à répondre aux exercices.

Utilise uniquement le contenu utile du contexte fourni.
Utilise le Markdown.
"""

    client = get_client()

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        temperature=0.4,
        messages=[
            {
                "role": "system",
                "content": (
                    "Tu es un coach pédagogique. "
                    "Tu enrichis l'apprentissage sans répéter."
                ),
            },
            {
                "role": "user",
                "content": prompt,
            },
        ],
    )

    return response.choices[0].message.content.strip()


# ==========================================================
# QUESTION COURANTE
# ==========================================================


def get_current_item(active_learning: Optional[dict]) -> Optional[dict]:

    if not active_learning:
        return None

    items = active_learning.get("questions") or active_learning.get("items", [])
    step_index = int(active_learning.get("step_index", 0))

    if 0 <= step_index < len(items):
        return items[step_index]

    return None



def render_current_item(active_learning: Optional[dict]) -> str:

    item = get_current_item(active_learning)

    if not item:
        return "Il n’y a pas de question disponible pour le moment."

    items = active_learning.get("questions") or active_learning.get("items", [])
    step_index = int(active_learning.get("step_index", 0)) + 1
    total = len(items)

    item_type = item.get("type")
    question = item.get("question", "")

    if item_type == "true_false":
        return (
            f"## Question {step_index}/{total} — Vrai ou Faux\n\n"
            f"{question}\n\n"
            "Réponds par vrai ou faux."
        )

    if item_type == "mcq":
        return (
            f"## Question {step_index}/{total} — Choix multiple\n\n"
            f"{question}\n"
        )

    if item_type == "code_gap":
        language = item.get("language", "java")
        starter_code = item.get("starter_code", "")

        return (
            f"## Question {step_index}/{total} — Compléter le code\n\n"
            f"{question}\n\n"
            f"```{language}\n"
            f"{starter_code}\n"
            f"```\n\n"
            "Écris seulement la partie manquante."
        )

    return f"## Question {step_index}/{total}\n\n{question}"


# ==========================================================
# CORRECTION LLM POUR REPONSES OUVERTES
# ==========================================================


def grade_with_llm(
    item: dict,
    user_answer: str,
) -> dict:

    client = get_client()

    prompt = f"""
Tu es un correcteur pédagogique pour un cours de programmation au cégep.

Question :
{item.get("question", "")}

Code à compléter :
{item.get("starter_code", "")}

Réponse attendue comme exemple :
{item.get("expected_answer", "")}

Réponse de l'étudiant :
{user_answer}

Explication pédagogique :
{item.get("explanation", "")}

Règles :
- Ne corrige pas uniquement par égalité exacte.
- Accepte une réponse équivalente si elle est correcte en Java.
- Si le trou est dans System.out.println(___), accepte toute chaîne de caractères valide comme "Salut", "Bonjour", "Test".
- Si le trou attend un opérateur, accepte seulement un opérateur correct.
- Si le trou attend un nom de variable, accepte un identifiant Java valide.
- Refuse une réponse qui rend le code invalide.
- Réponds uniquement en JSON valide.
- Si la réponse de l'étudiant est incorrecte, donne un indice pédagogique clair.
- L'indice doit aider l'étudiant à se rapprocher de la réponse sans donner directement la solution.
- Explique brièvement quoi observer dans le code.
- Sois encourageant et concis.

Format obligatoire :
{{
  "correct": true,
  "feedback": "..."
}}

ou

{{
  "correct": false,
  "feedback": "..."
}}
"""

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            temperature=0,
            messages=[
                {
                    "role": "system",
                    "content": "Tu es un correcteur pédagogique. Tu retournes uniquement du JSON valide.",
                },
                {
                    "role": "user",
                    "content": prompt,
                },
            ],
        )

        raw = response.choices[0].message.content or ""
        raw = raw.strip()

        if raw.startswith("```"):
            raw = re.sub(r"^```json\s*", "", raw)
            raw = re.sub(r"^```\s*", "", raw)
            raw = re.sub(r"\s*```$", "", raw)

        data = json.loads(raw)

        return {
            "correct": bool(data.get("correct", False)),
            "feedback": data.get("feedback", "Correction effectuée."),
        }

    except Exception:
        expected = normalize_code_gap_answer(item.get("expected_answer", ""))
        answer = normalize_code_gap_answer(user_answer)
        is_correct = answer == expected

        return {
            "correct": is_correct,
            "feedback": (
                item.get("explanation", "Bonne réponse.")
                if is_correct
                else (
                    "Ce n’est pas encore correct. "
                    + item.get(
                        "hint",
                        "Relis la ligne et complète seulement la partie manquante, sans réécrire toute l’instruction.",
                    )
                )
            ),
        }


# ==========================================================
# CORRECTION PRINCIPALE
# ==========================================================


def grade_item(
    item: dict,
    user_answer: str,
) -> dict:

    item_type = item.get("type")
    grading_mode = item.get("grading_mode", "exact")

    if item_type in {"true_false", "mcq"}:
        expected = normalize_text(item.get("expected_answer", ""))
        answer = normalize_text(user_answer)

        is_correct = answer == expected

        return {
            "score": 1.0 if is_correct else 0.0,
            "verdict": "correct" if is_correct else "incorrect",
            "feedback": (
                "✅ Bonne réponse.\n\n" + item.get("explanation", "")
                if is_correct
                else (
                    "❌ Ce n’est pas encore ça.\n\n"
                    "Indice : "
                    + item.get(
                        "hint",
                        item.get(
                            "explanation",
                            "relis la définition et l’exemple du concept avant de répondre.",
                        ),
                    )
                )
            ),
        }

    if item_type == "code_gap":

        if grading_mode == "llm":
            result = grade_with_llm(
                item=item,
                user_answer=user_answer,
            )

            return {
                "score": 1.0 if result["correct"] else 0.0,
                "verdict": "correct" if result["correct"] else "incorrect",
                "feedback": result["feedback"],
            }

        expected_raw = str(item.get("expected_answer", "") or "")
        answer_raw = str(user_answer or "")

        expected = normalize_code_gap_answer(expected_raw)
        answer = normalize_code_gap_answer(answer_raw)
        question = normalize_text(item.get("question", ""))

        is_correct = code_gap_answers_are_equivalent(
            expected_raw,
            answer_raw,
        )

        # Compatibilité avec les anciennes questions href ambiguës : si la
        # cible exacte n'était pas indiquée, accepter toute cible HTML valide.
        html_href_gap = re.search(
            r"href\s*=\s*([\"'])___\1",
            str(item.get("starter_code", "") or ""),
            flags=re.IGNORECASE,
        )
        expected_is_stated_in_question = normalize_text(
            expected_raw
        ) in normalize_text(item.get("question", ""))

        if (
            not is_correct
            and html_href_gap
            and not expected_is_stated_in_question
            and is_valid_html_href_answer(answer_raw)
        ):
            is_correct = True

        # Accepter une valeur entière différente lorsque la question
        # ne précise pas explicitement la valeur à utiliser.
        expected_is_integer = expected.lstrip("-").isdigit()
        answer_is_integer = answer.lstrip("-").isdigit()
        expected_is_stated = expected in question.split()

        if (
            not is_correct
            and expected_is_integer
            and answer_is_integer
            and not expected_is_stated
        ):
            is_correct = True

        return {
            "score": 1.0 if is_correct else 0.0,
            "verdict": "correct" if is_correct else "incorrect",
            "feedback": (
                item.get(
                    "explanation",
                    "Bonne réponse : la valeur fournie est un entier valide.",
                )
                if is_correct
                else (
                    "Ce n’est pas encore ça. "
                    + item.get(
                        "hint",
                        "Réessaie en respectant la syntaxe demandée "
                        "et complète seulement le trou.",
                    )
                )
            ),
        }

    return {
        "score": 0.0,
        "verdict": "incorrect",
        "feedback": "Type de question non reconnu.",
    }
