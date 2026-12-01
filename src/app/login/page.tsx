"use client"

import { useState } from "react"

export default function LoginPage() {
  const [accepted, setAccepted] = useState(false)

const handleGoogleLogin = () => {
  if (!accepted) return

  window.location.assign("/auth/login?returnTo=/home")
}

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center p-8">
      <div className="w-full max-w-2xl rounded-3xl border border-zinc-700 bg-black/80 backdrop-blur-xl shadow-2xl p-12">

        <div className="text-center">
          <h1 className="text-5xl font-bold">
            △ EduCare
          </h1>

          <p className="mt-4 text-zinc-400 text-lg">
            powered by <span className="font-semibold">EduCare AI</span>
          </p>

          <h2 className="mt-14 text-4xl leading-relaxed font-light">
            Connectez-vous pour accéder
            <br />
            à votre coach pédagogique intelligent
          </h2>
        </div>

        <div className="mt-12 rounded-2xl border border-blue-500 bg-blue-950/20 p-5">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="mt-1 h-5 w-5"
            />

            <span className="text-base text-zinc-300">
              J’accepte les conditions d’utilisation, la politique de confidentialité
              et l’accord d’utilisation.
            </span>
          </label>
        </div>

        <button
          onClick={handleGoogleLogin}
          disabled={!accepted}
          className="
            mt-8
            w-full
            rounded-2xl
            py-5
            text-lg
            font-semibold
            transition-all
            bg-blue-600
            hover:bg-blue-500
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
        >
          🌐 Continuer avec Google
        </button>

        <button
          disabled
          className="
            mt-4
            w-full
            rounded-2xl
            py-5
            text-lg
            border
            border-zinc-700
            text-zinc-500
            cursor-not-allowed
          "
        >
          LinkedIn (bientôt disponible)
        </button>

      </div>
    </main>
  )
}