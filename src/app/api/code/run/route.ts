import { NextResponse } from "next/server"

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const response = await fetch(`${API_URL}/code/run`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    })

    const data = await response.json()

    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    return NextResponse.json(
      {
        output:
          error instanceof Error
            ? `Impossible de joindre FastAPI : ${error.message}`
            : "Impossible de joindre FastAPI.",
      },
      { status: 502 }
    )
  }
}
