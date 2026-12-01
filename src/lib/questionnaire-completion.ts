export type QuestionnaireType = "SUS" | "SATISFACTION" | "SOCIO_AFFECTIF"

const knownCompletion = new Map<string, boolean>()
const pendingChecks = new Map<string, Promise<boolean>>()

function completionKey(
  participantCode: string,
  _course: string,
  questionnaireType: QuestionnaireType
) {
  return [
    "educare_questionnaire_completed_v2",
    participantCode.trim().toUpperCase(),
    questionnaireType,
  ].join(":")
}

export function hasCompletedQuestionnaire(
  participantCode: string,
  course: string,
  questionnaireType: QuestionnaireType
) {
  const normalizedParticipant = participantCode.trim().toUpperCase()
  const currentKey = completionKey(normalizedParticipant, course, questionnaireType)

  if (localStorage.getItem(currentKey) === "true") {
    knownCompletion.set(currentKey, true)
    return true
  }

  // Compatibilité avec les verrouillages v1, qui contenaient le cours.
  const legacyPrefix = `educare_questionnaire_completed_v1:${normalizedParticipant}:`
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index)
    if (
      key?.startsWith(legacyPrefix) &&
      key.endsWith(`:${questionnaireType}`) &&
      localStorage.getItem(key) === "true"
    ) {
      localStorage.setItem(currentKey, "true")
      knownCompletion.set(currentKey, true)
      return true
    }
  }

  return false
}

export function markQuestionnaireCompleted(
  participantCode: string,
  course: string,
  questionnaireType: QuestionnaireType
) {
  const key = completionKey(participantCode, course, questionnaireType)
  localStorage.setItem(key, "true")
  knownCompletion.set(key, true)
}

export async function checkQuestionnaireCompletion(
  participantCode: string,
  course: string,
  questionnaireType: QuestionnaireType
) {
  if (hasCompletedQuestionnaire(participantCode, course, questionnaireType)) {
    return true
  }

  const key = completionKey(participantCode, course, questionnaireType)
  const knownResult = knownCompletion.get(key)
  if (knownResult !== undefined) return knownResult

  const existingRequest = pendingChecks.get(key)
  if (existingRequest) return existingRequest

  const request = fetch("/api/questionnaires/status", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ participantCode, questionnaireType }),
    cache: "no-store",
  })
    .then(async (response) => {
      if (!response.ok) return false

      const result = (await response.json()) as { completed?: boolean }
      const completed = result.completed === true

      if (completed) {
        markQuestionnaireCompleted(participantCode, course, questionnaireType)
      } else {
        knownCompletion.set(key, false)
      }

      return completed
    })
    .finally(() => pendingChecks.delete(key))

  pendingChecks.set(key, request)
  return request
}

export function preloadQuestionnaireCompletionStatuses(
  participantCode: string,
  course: string
) {
  return Promise.all(
    (["SUS", "SATISFACTION", "SOCIO_AFFECTIF"] as const).map((type) =>
      checkQuestionnaireCompletion(participantCode, course, type)
    )
  )
}
