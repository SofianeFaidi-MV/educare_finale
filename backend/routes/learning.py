"""
Point d’entrée API des parcours d’apprentissage d’EDUCARE.
Gère le démarrage des concepts, la correction des réponses
et la génération d’explications complémentaires.
"""

# from fastapi import APIRouter
# from pydantic import BaseModel


# from learning.learning_flow import (
#     build_learning_sequence_from_rag,
#     render_teaching_block_from_rag,
#     render_detailed_teaching_block_from_rag,
#     render_current_item,
#     grade_item,
# )

# router = APIRouter()


# class LearningRequest(BaseModel):
#     course: str
#     concept: str


# class GradeRequest(BaseModel):
#     item: dict
#     answer: str


# @router.post("/start")
# async def start_learning(request: LearningRequest):
#     concept_key = request.concept.lower().strip()

#     sequence = build_learning_sequence_from_rag(
#         concept_key=concept_key,
#         module_code=request.course,
#     )

#     teaching = render_teaching_block_from_rag(
#         concept_key=concept_key,
#         module_code=request.course,
#     )
    
#     questions = sequence.get("questions", []) if sequence else []
#     current_item = questions[0] if questions else None

#     first_question = (
#         render_current_item({
#             **sequence,
#             "questions": questions,
#             "items": questions,
#             "step_index": 0,
#         })
#         if sequence and current_item
#         else ""
#     )

#     return {
#         "teaching": teaching,
#         "sequence": sequence,
#         "question": first_question,
#         "currentItem": current_item,
#     }


# @router.post("/grade")
# async def grade_learning_item(request: GradeRequest):
#     result = grade_item(
#         item=request.item,
#         user_answer=request.answer,
#     )

#     return {
#         "result": result,
#         "feedback": (
#             "✅ Bonne réponse.\n\n" + result.get("feedback", "")
#             if result["verdict"] == "correct"
#             else "❌ Ce n’est pas encore ça.\n\n" + result.get("feedback", "")
#         ),
#     }

# class MoreExplanationRequest(BaseModel):
#     course: str
#     concept: str


# @router.post("/more")
# async def get_more_explanation(request: MoreExplanationRequest):
#     concept_key = request.concept.lower().strip()

#     explanation = render_detailed_teaching_block_from_rag(
#         concept_key=concept_key,
#         module_code=request.course,
#     )

#     return {
#         "explanation": explanation
#     }

import logging
import traceback

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from learning.learning_flow import (
    build_learning_sequence_from_rag,
    render_teaching_block_from_rag,
    render_detailed_teaching_block_from_rag,
    render_current_item,
    grade_item,
)
from learning.concept_elements import get_concept_elements

router = APIRouter()
logger = logging.getLogger(__name__)


class LearningRequest(BaseModel):
    course: str
    concept: str


class GradeRequest(BaseModel):
    item: dict
    answer: str


class MoreExplanationRequest(BaseModel):
    course: str
    concept: str
    element_key: str
    detail_level: int = 1


@router.post("/start")
async def start_learning(request: LearningRequest):
    try:
        concept_key = request.concept.lower().strip()

        logger.info(
            "Démarrage apprentissage : course=%s concept=%s",
            request.course,
            concept_key,
        )

        sequence = build_learning_sequence_from_rag(
            concept_key=concept_key,
            module_code=request.course,
        )

        if not sequence:
            raise ValueError(
                f"Aucune séquence produite pour "
                f"{request.course}/{concept_key}"
            )

        teaching = render_teaching_block_from_rag(
            concept_key=concept_key,
            module_code=request.course,
        )

        first_question = render_current_item({
            **sequence,
            "step_index": 0,
        })

        return {
            "teaching": teaching,
            "teaching_elements": get_concept_elements(
                request.course,
                concept_key,
            ),
            "sequence": sequence,
            "first_question": first_question,
        }

    except Exception as error:
        logger.exception("Erreur dans /learning/start")

        raise HTTPException(
            status_code=500,
            detail={
                "error": type(error).__name__,
                "message": str(error),
                "traceback": traceback.format_exc(),
            },
        )


@router.post("/grade")
async def grade_learning(request: GradeRequest):
    try:
        return grade_item(
            request.item,
            request.answer,
        )

    except Exception as error:
        logger.exception("Erreur dans /learning/grade")

        raise HTTPException(
            status_code=500,
            detail={
                "error": type(error).__name__,
                "message": str(error),
            },
        )


@router.post("/more")
async def get_more_explanation(request: MoreExplanationRequest):
    try:
        concept_key = request.concept.lower().strip()

        explanation = render_detailed_teaching_block_from_rag(
            concept_key=concept_key,
            module_code=request.course,
            element_key=request.element_key,
            detail_level=request.detail_level,
        )

        return {
            "explanation": explanation,
            "element_key": request.element_key,
            "detail_level": request.detail_level,
        }

    except Exception as error:
        logger.exception("Erreur dans /learning/more")

        raise HTTPException(
            status_code=500,
            detail={
                "error": type(error).__name__,
                "message": str(error),
            },
        )
