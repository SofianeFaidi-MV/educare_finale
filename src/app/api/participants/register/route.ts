import { NextResponse } from "next/server"

const PARTICIPANT_CODE_PATTERN = /^[A-Z0-9-]{4,20}$/

type RegistrationBody = {
  code?: unknown
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RegistrationBody

    if (typeof body.code !== "string") {
      return NextResponse.json({ detail: "Code participant requis." }, { status: 400 })
    }

    const code = body.code.trim().toUpperCase()

    if (!PARTICIPANT_CODE_PATTERN.test(code)) {
      return NextResponse.json({ detail: "Format du code participant invalide." }, { status: 400 })
    }

    const scriptUrl = process.env.GOOGLE_SHEETS_SCRIPT_URL
    const sharedSecret = process.env.GOOGLE_SHEETS_SHARED_SECRET

    if (!scriptUrl || !sharedSecret) {
      console.error("Google Sheets participant storage is not configured")
      return NextResponse.json(
        { detail: "Service d’identification non configuré." },
        { status: 503 }
      )
    }

    const sheetResponse = await fetch(scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: sharedSecret,
        event_type: "participant_registered",
        participant_code: code,
        occurred_at: new Date().toISOString(),
      }),
      cache: "no-store",
      redirect: "follow",
    })

    const result = (await sheetResponse.json()) as {
      ok?: boolean
      error?: string
    }

    if (!sheetResponse.ok || !result.ok) {
      const status = result.error === "unknown_participant" ? 404 : 503
      const detail =
        status === 404
          ? "Code participant non reconnu."
          : "Impossible d’enregistrer le participant pour le moment."

      return NextResponse.json({ detail }, { status })
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error(
      "Participant registration failed",
      error instanceof Error ? error.message : "unknown"
    )
    return NextResponse.json(
      { detail: "Service d’identification temporairement inaccessible." },
      { status: 503 }
    )
  }
}
