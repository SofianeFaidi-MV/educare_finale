export type EvaluationType = "pretest" | "posttest"

type EvaluationStatusResponse = {
  completed?: boolean
  pretestCompleted?: boolean
  learningCompleted?: boolean
}

const pendingChecks = new Map<string, Promise<EvaluationStatusResponse>>()

function completionKey(
  participantCode: string,
  course: string,
  evaluation: EvaluationType
) {
  return [
    "educare_evaluation_completed_v1",
    participantCode.trim().toUpperCase(),
    course,
    evaluation,
  ].join(":")
}

export function hasCompletedEvaluation(
  participantCode: string,
  course: string,
  evaluation: EvaluationType
) {
  if (typeof window === "undefined") return false

  return (
    localStorage.getItem(
      completionKey(participantCode, course, evaluation)
    ) === "true"
  )
}

export function markEvaluationCompleted(
  participantCode: string,
  course: string,
  evaluation: EvaluationType
) {
  localStorage.setItem(
    completionKey(participantCode, course, evaluation),
    "true"
  )
}

export async function checkEvaluationStatus(
  participantCode: string,
  course: string,
  evaluation: EvaluationType
) {
  if (hasCompletedEvaluation(participantCode, course, evaluation)) {
    return { completed: true } satisfies EvaluationStatusResponse
  }

  const key = completionKey(participantCode, course, evaluation)
  const existingRequest = pendingChecks.get(key)

  if (existingRequest) return existingRequest

  const request = fetch(`/api/evaluations/${evaluation}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "status", participantCode, course }),
  })
    .then(async (response) => {
      if (!response.ok) throw new Error("evaluation_status_failed")

      const result = (await response.json()) as EvaluationStatusResponse

      if (result.completed === true) {
        markEvaluationCompleted(participantCode, course, evaluation)
      }

      return result
    })
    .finally(() => pendingChecks.delete(key))

  pendingChecks.set(key, request)
  return request
}
