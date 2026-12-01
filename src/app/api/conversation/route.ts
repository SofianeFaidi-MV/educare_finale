import { NextResponse } from "next/server"

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

type LearningAction = "start" | "grade" | "more"

const endpointByAction: Record<LearningAction, string> = {
  start: "/learning/start",
  grade: "/learning/grade",
  more: "/learning/more",
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const action = body?.action as LearningAction | undefined

    if (!action || !(action in endpointByAction)) {
      return NextResponse.json(
        { error: "Action d'apprentissage invalide." },
        { status: 400 }
      )
    }

    const { action: _action, ...payload } = body

    const response = await fetch(`${API_URL}${endpointByAction[action]}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })

    const data = await response.json()

    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? `Impossible de joindre FastAPI : ${error.message}`
            : "Impossible de joindre FastAPI.",
      },
      { status: 502 }
    )
  }
}
