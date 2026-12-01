/**
 * Gère les interactions entre l’interface EDUCARE et les services d’apprentissage.
 * Permet de démarrer un parcours, corriger les réponses de l’apprenant et obtenir des explications complémentaires.
 */

import type { CourseId } from "@/lib/learning-paths"

export async function startLearning(
  course: CourseId,
  concept: string
) {
  const response = await fetch("/api/conversation", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      action: "start",
      course,
      concept,
    }),
  })

  if (!response.ok) {
    throw new Error("Erreur lors du chargement du parcours.")
  }

  return response.json()
}

export async function gradeLearning(
  item: unknown,
  answer: string
) {
  const response = await fetch("/api/conversation", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      action: "grade",
      item,
      answer,
    }),
  })

  if (!response.ok) {
    throw new Error("Erreur lors de la correction.")
  }

  return response.json()
}

export async function getMoreExplanation(
  course: string,
  concept: string,
  elementKey = "",
  detailLevel = 1
) {
  const response = await fetch("/api/conversation", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      action: "more",
      course,
      concept,
      element_key: elementKey,
      detail_level: detailLevel,
    }),
  })

  if (!response.ok) {
    throw new Error("Erreur lors du chargement de l'explication détaillée.")
  }

  return response.json()
}
