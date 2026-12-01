"""
Expose l’interface de communication entre le frontend et le coach conversationnel d’EDUCARE.
Reçoit les requêtes des apprenants, transmet le contexte au moteur pédagogique
et retourne les réponses générées par le système.
"""

from fastapi import APIRouter
from pydantic import BaseModel

from coach.coach import generate_conversation_reply

router = APIRouter()


class ChatMessage(BaseModel):
    role: str
    text: str


class ChatRequest(BaseModel):
    course: str
    question: str
    messages: list[ChatMessage] = []


@router.post("/chat")
async def chat(request: ChatRequest):
    result = generate_conversation_reply(
        course=request.course,
        question=request.question,
        messages=[
            {
                "role": message.role,
                "text": message.text,
            }
            for message in request.messages
        ],
    )

    return {
        "answer": result["answer"],
        "metadata": result.get("metadata", {}),
    }