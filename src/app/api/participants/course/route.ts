import { NextResponse } from "next/server"

const PARTICIPANT_CODE_PATTERN = /^[A-Z0-9-]{4,20}$/
const COURSE_IDS = new Set(["420-111", "420-210", "420-112", "python"])

type CourseSelectionBody = {
  action?: unknown
  participantCode?: unknown
  course?: unknown
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CourseSelectionBody
    const participantCode =
      typeof body.participantCode === "string"
        ? body.participantCode.trim().toUpperCase()
        : ""
    const action = typeof body.action === "string" ? body.action : ""
    const course = typeof body.course === "string" ? body.course : ""

    if (!PARTICIPANT_CODE_PATTERN.test(participantCode)) {
      return NextResponse.json({ detail: "Participant invalide." }, { status: 400 })
    }

    if (action !== "status" && (action !== "select" || !COURSE_IDS.has(course))) {
      return NextResponse.json({ detail: "Sélection de cours invalide." }, { status: 400 })
    }

    const scriptUrl = process.env.GOOGLE_SHEETS_SCRIPT_URL
    const sharedSecret = process.env.GOOGLE_SHEETS_SHARED_SECRET

    if (!scriptUrl || !sharedSecret) {
      return NextResponse.json(
        { detail: "Service de sélection du cours non configuré." },
        { status: 503 }
      )
    }

    const sheetResponse = await fetch(scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: sharedSecret,
        event_type: action === "status" ? "course_selection_status" : "course_selected",
        participant_code: participantCode,
        course,
        occurred_at: new Date().toISOString(),
      }),
      cache: "no-store",
      redirect: "follow",
    })

    const result = (await sheetResponse.json()) as {
      ok?: boolean
      error?: string
      selected_course?: string
    }

    if (!sheetResponse.ok || !result.ok) {
      const status = result.error === "course_already_locked" ? 409 : 503
      return NextResponse.json(
        {
          detail:
            status === 409
              ? "Un autre cours est déjà verrouillé pour ce participant."
              : "Impossible d’enregistrer le choix du cours.",
        },
        { status }
      )
    }

    return NextResponse.json({
      ok: true,
      selectedCourse: COURSE_IDS.has(result.selected_course ?? "")
        ? result.selected_course
        : null,
    })
  } catch (error) {
    console.error(
      "Course selection failed",
      error instanceof Error ? error.message : "unknown"
    )
    return NextResponse.json(
      { detail: "Service de sélection du cours temporairement inaccessible." },
      { status: 503 }
    )
  }
}
