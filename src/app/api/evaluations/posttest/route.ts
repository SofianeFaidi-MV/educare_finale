import { NextResponse } from "next/server"
import { POSTTEST_ANSWER_KEYS } from "@/lib/posttest-answer-key.server"
import type { CourseId } from "@/lib/learning-paths"

const PARTICIPANT_CODE_PATTERN = /^[A-Z0-9-]{4,20}$/
const COURSE_IDS: readonly string[] = ["420-111", "420-210", "420-112"]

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
    pretest_completed?: boolean
    learning_completed?: boolean
    pretest_score?: number
    error?: string
  }
  if (!response.ok || !result.ok) throw new Error(result.error ?? "sheets_error")
  return result
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>
    const participantCode = typeof body.participantCode === "string"
      ? body.participantCode.trim().toUpperCase()
      : ""
    const course = typeof body.course === "string" ? body.course : ""
    if (!PARTICIPANT_CODE_PATTERN.test(participantCode) || !COURSE_IDS.includes(course as CourseId)) {
      return NextResponse.json({ detail: "Participant ou cours invalide." }, { status: 400 })
    }

    if (body.action === "status") {
      const result = await callSheets({
        event_type: "posttest_status",
        participant_code: participantCode,
        course,
      })
      return NextResponse.json({
        completed: result.completed === true,
        pretestCompleted: result.pretest_completed === true,
        learningCompleted: result.learning_completed === true,
      })
    }

    if (body.action !== "submit" || typeof body.answers !== "object" || !body.answers) {
      return NextResponse.json({ detail: "Soumission invalide." }, { status: 400 })
    }
    const answers = body.answers as Record<string, unknown>
    const answerKey = POSTTEST_ANSWER_KEYS[course as CourseId]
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
    const result = await callSheets({
      event_type: "posttest_submission",
      participant_code: participantCode,
      course,
      answers,
      score,
      total: questionIds.length,
      duration_ms: Math.max(0, Math.round(Number(body.durationMs) || 0)),
      occurred_at: new Date().toISOString(),
    })
    const pretestScore = Number(result.pretest_score)
    return NextResponse.json({
      ok: true,
      score,
      total: questionIds.length,
      gain: Number.isFinite(pretestScore) ? score - pretestScore : null,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown"
    console.error("Posttest service failed", message)
    if (message === "pretest_required") {
      return NextResponse.json({ detail: "Le prétest doit être terminé avant le post-test." }, { status: 409 })
    }
    if (message === "learning_required") {
      return NextResponse.json({ detail: "Le parcours doit être terminé avant le post-test." }, { status: 409 })
    }
    return NextResponse.json({ detail: "Service du post-test temporairement inaccessible." }, { status: 503 })
  }
}
