import { NextResponse } from "next/server"

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const response = await fetch(
      `${API_URL}/chat`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    )

    if (!response.ok) {
      throw new Error("Backend unavailable")
    }

    const data = await response.json()

    return NextResponse.json(data)
  } catch {
    return NextResponse.json({
      answer: `
# Mode Développement

Le backend FastAPI n'est pas encore connecté.

Cours : **test**

EduCare fonctionne actuellement en mode local.
`,
    })
  }
}