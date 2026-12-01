/**
 * Gère l’envoi des messages du chat vers l’API EDUCARE.
 * Transmet le cours, la question et l’historique de conversation, puis retourne la réponse générée.
 */

import type { CourseId } from "@/lib/learning-paths"

type ChatMessage = {
  role: "user" | "assistant"
  text: string
}

export async function getMockChatResponse(
  course: CourseId,
  question: string,
  messages: ChatMessage[] = []
) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      course,
      question,
      messages,
    }),
  })

  const data = await response.json()

  return data.answer
}