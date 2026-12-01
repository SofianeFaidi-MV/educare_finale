import { NextResponse } from "next/server"

const PARTICIPANT_CODE_PATTERN = /^[A-Z0-9-]{4,20}$/

type SatisfactionBody = {
  participantCode?: unknown
  course?: unknown
  answers?: unknown
  comment?: unknown
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SatisfactionBody
    const participantCode =
      typeof body.participantCode === "string"
        ? body.participantCode.trim().toUpperCase()
        : ""
    const answers = Array.isArray(body.answers) ? body.answers : []
    const comment = typeof body.comment === "string" ? body.comment.trim() : ""

    if (
      !PARTICIPANT_CODE_PATTERN.test(participantCode) ||
      answers.length !== 8 ||
      answers.some(
        (answer) =>
          !Number.isInteger(answer) || Number(answer) < 1 || Number(answer) > 5
      ) ||
      comment.length > 2000
    ) {
      return NextResponse.json(
        { detail: "Réponses au questionnaire invalides." },
        { status: 400 }
      )
    }

    const scriptUrl = process.env.GOOGLE_SHEETS_SCRIPT_URL
    const sharedSecret = process.env.GOOGLE_SHEETS_SHARED_SECRET

    if (!scriptUrl || !sharedSecret) {
      return NextResponse.json(
        { detail: "Service de questionnaire non configuré." },
        { status: 503 }
      )
    }

    const sheetResponse = await fetch(scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: sharedSecret,
        event_type: "satisfaction_questionnaire",
        participant_code: participantCode,
        course: typeof body.course === "string" ? body.course : "",
        answers,
        comment,
        occurred_at: new Date().toISOString(),
      }),
      cache: "no-store",
      redirect: "follow",
    })

    const result = (await sheetResponse.json()) as { ok?: boolean; error?: string }

    if (!sheetResponse.ok || !result.ok) {
      console.error(
        "Satisfaction questionnaire rejected",
        result.error ?? sheetResponse.status
      )
      return NextResponse.json(
        { detail: "Impossible d’enregistrer le questionnaire." },
        { status: 503 }
      )
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error(
      "Satisfaction questionnaire failed",
      error instanceof Error ? error.message : "unknown"
    )
    return NextResponse.json(
      { detail: "Service de questionnaire temporairement inaccessible." },
      { status: 503 }
    )
  }
}
