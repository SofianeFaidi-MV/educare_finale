import { NextResponse } from "next/server"

const PARTICIPANT_CODE_PATTERN = /^[A-Z0-9-]{4,20}$/
const ALLOWED_EVENTS = new Set([
  "concept_started",
  "answer_submitted",
  "more_explanation_requested",
  "study_time_recorded",
  "learning_completed",
])

type TraceBody = {
  participantCode?: unknown
  eventType?: unknown
  course?: unknown
  concept?: unknown
  exerciseId?: unknown
  questionType?: unknown
  answer?: unknown
  correct?: unknown
  score?: unknown
  durationMs?: unknown
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as TraceBody
    const participantCode =
      typeof body.participantCode === "string"
        ? body.participantCode.trim().toUpperCase()
        : ""
    const eventType = typeof body.eventType === "string" ? body.eventType : ""

    if (
      !PARTICIPANT_CODE_PATTERN.test(participantCode) ||
      !ALLOWED_EVENTS.has(eventType)
    ) {
      return NextResponse.json({ detail: "Trace invalide." }, { status: 400 })
    }

    const scriptUrl = process.env.GOOGLE_SHEETS_SCRIPT_URL
    const sharedSecret = process.env.GOOGLE_SHEETS_SHARED_SECRET

    if (!scriptUrl || !sharedSecret) {
      return NextResponse.json(
        { detail: "Service de traces non configuré." },
        { status: 503 }
      )
    }

    const sheetResponse = await fetch(scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: sharedSecret,
        event_type: "learning_trace",
        participant_code: participantCode,
        learning_event: eventType,
        course: typeof body.course === "string" ? body.course : "",
        concept: typeof body.concept === "string" ? body.concept : "",
        exercise_id:
          typeof body.exerciseId === "string" ? body.exerciseId : "",
        question_type:
          typeof body.questionType === "string" ? body.questionType : "",
        answer: typeof body.answer === "string" ? body.answer.slice(0, 2000) : "",
        correct: typeof body.correct === "boolean" ? body.correct : null,
        score: typeof body.score === "number" ? body.score : null,
        duration_ms:
          typeof body.durationMs === "number" ? Math.max(0, body.durationMs) : null,
        occurred_at: new Date().toISOString(),
      }),
      cache: "no-store",
      redirect: "follow",
    })

    const result = (await sheetResponse.json()) as { ok?: boolean; error?: string }

    if (!sheetResponse.ok || !result.ok) {
      console.error("Learning trace rejected", result.error ?? sheetResponse.status)
      return NextResponse.json(
        { detail: "Impossible d’enregistrer la trace." },
        { status: 503 }
      )
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error(
      "Learning trace failed",
      error instanceof Error ? error.message : "unknown"
    )
    return NextResponse.json(
      { detail: "Service de traces temporairement inaccessible." },
      { status: 503 }
    )
  }
}
