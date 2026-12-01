type LearningTrace = {
  participantCode: string
  eventType:
    | "concept_started"
    | "answer_submitted"
    | "more_explanation_requested"
    | "study_time_recorded"
    | "learning_completed"
  course: string
  concept?: string
  exerciseId?: string
  questionType?: string
  answer?: string
  correct?: boolean
  score?: number
  durationMs?: number
}

export const TRACE_SYNC_FAILED_EVENT = "educare:trace-sync-failed"

export function notifyTraceSyncFailure() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(TRACE_SYNC_FAILED_EVENT))
  }
}

export async function recordLearningTrace(trace: LearningTrace) {
  try {
    const response = await fetch("/api/traces", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(trace),
    })

    if (!response.ok) notifyTraceSyncFailure()
    return response.ok
  } catch {
    notifyTraceSyncFailure()
    return false
  }
}
