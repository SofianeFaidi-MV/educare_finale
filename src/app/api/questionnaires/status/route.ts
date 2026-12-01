import { NextResponse } from "next/server"

const PARTICIPANT_CODE_PATTERN = /^[A-Z0-9-]{4,20}$/
const QUESTIONNAIRE_TYPES = ["SUS", "SATISFACTION", "SOCIO_AFFECTIF"] as const

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      participantCode?: unknown
      questionnaireType?: unknown
    }
    const participantCode =
      typeof body.participantCode === "string"
        ? body.participantCode.trim().toUpperCase()
        : ""
    const questionnaireType =
      typeof body.questionnaireType === "string" ? body.questionnaireType : ""

    if (
      !PARTICIPANT_CODE_PATTERN.test(participantCode) ||
      !QUESTIONNAIRE_TYPES.includes(
        questionnaireType as (typeof QUESTIONNAIRE_TYPES)[number]
      )
    ) {
      return NextResponse.json({ detail: "Demande invalide." }, { status: 400 })
    }

    const scriptUrl = process.env.GOOGLE_SHEETS_SCRIPT_URL
    const sharedSecret = process.env.GOOGLE_SHEETS_SHARED_SECRET
    if (!scriptUrl || !sharedSecret) {
      return NextResponse.json({ detail: "Service non configuré." }, { status: 503 })
    }

    const sheetResponse = await fetch(scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: sharedSecret,
        event_type: "questionnaire_status",
        participant_code: participantCode,
        questionnaire_type: questionnaireType,
      }),
      cache: "no-store",
      redirect: "follow",
    })
    const result = (await sheetResponse.json()) as {
      ok?: boolean
      completed?: boolean
    }

    if (!sheetResponse.ok || !result.ok) {
      return NextResponse.json({ detail: "Vérification impossible." }, { status: 503 })
    }

    return NextResponse.json({ completed: result.completed === true })
  } catch {
    return NextResponse.json({ detail: "Service temporairement inaccessible." }, { status: 503 })
  }
}
