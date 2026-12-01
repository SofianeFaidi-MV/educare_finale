import { NextResponse } from "next/server"
import { PRETEST_ANSWER_KEYS } from "@/lib/pretest-answer-key.server"
import type { CourseId } from "@/lib/learning-paths"

const PARTICIPANT_CODE_PATTERN = /^[A-Z0-9-]{4,20}$/
const COURSE_IDS: readonly string[] = ["420-111", "420-210", "420-112"]

type RequestBody = {
  action?: unknown
  participantCode?: unknown
  course?: unknown
  answers?: unknown
  durationMs?: unknown
}

async function callSheets(payload: Record<string, unknown>) {
  const scriptUrl = process.env.GOOGLE_SHEETS_SCRIPT_URL
  const sharedSecret = process.env.GOOGLE_SHEETS_SHARED_SECRET
  if (!scriptUrl || !sharedSecret) throw new Error("not_configured")

  const response = await fetch(scriptUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret: sharedSecret, ...payload }),
    cache: "no-store",
    redirect: "follow",
  })
  const result = (await response.json()) as {
    ok?: boolean
    completed?: boolean
    error?: string
  }
  if (!response.ok || !result.ok) throw new Error(result.error ?? "sheets_error")
  return result
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RequestBody
    const participantCode = typeof body.participantCode === "string"
      ? body.participantCode.trim().toUpperCase()
      : ""
    const course = typeof body.course === "string" ? body.course : ""

    if (
      !PARTICIPANT_CODE_PATTERN.test(participantCode) ||
      !COURSE_IDS.includes(course as CourseId)
    ) {
      return NextResponse.json({ detail: "Participant ou cours invalide." }, { status: 400 })
    }

    if (body.action === "status") {
      const result = await callSheets({
        event_type: "pretest_status",
        participant_code: participantCode,
        course,
      })
      return NextResponse.json({ completed: result.completed === true })
    }

    if (body.action !== "submit" || typeof body.answers !== "object" || !body.answers) {
      return NextResponse.json({ detail: "Soumission invalide." }, { status: 400 })
    }

    const answers = body.answers as Record<string, unknown>
    const answerKey = PRETEST_ANSWER_KEYS[course as CourseId]
    const questionIds = Object.keys(answerKey)
    if (
      Object.keys(answers).length !== questionIds.length ||
      questionIds.some((id) => !Number.isInteger(answers[id]) || Number(answers[id]) < 0 || Number(answers[id]) > 3)
    ) {
      return NextResponse.json({ detail: "Veuillez répondre à toutes les questions." }, { status: 400 })
    }

    const score = questionIds.reduce(
      (total, id) => total + (Number(answers[id]) === answerKey[id] ? 1 : 0),
      0
    )
    const durationMs = Math.max(0, Math.round(Number(body.durationMs) || 0))

    await callSheets({
      event_type: "pretest_submission",
      participant_code: participantCode,
      course,
      answers,
      score,
      total: questionIds.length,
      duration_ms: durationMs,
      occurred_at: new Date().toISOString(),
    })

    return NextResponse.json({ ok: true, score, total: questionIds.length })
  } catch (error) {
    console.error("Pretest service failed", error instanceof Error ? error.message : "unknown")
    return NextResponse.json(
      { detail: "Service du prétest temporairement inaccessible." },
      { status: 503 }
    )
  }
}
