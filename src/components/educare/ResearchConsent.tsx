"use client"

import { useState } from "react"
import Link from "next/link"
import { Check, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"

type ResearchConsentProps = {
  onAccept: () => void
}

export function ResearchConsent({ onAccept }: ResearchConsentProps) {
  const [hasConfirmed, setHasConfirmed] = useState(false)

  return (
    <main className="min-h-screen bg-[#11121a] px-4 py-10 text-white">
      <section className="mx-auto w-full max-w-3xl rounded-3xl border border-violet-500/30 bg-[#1b1c27] p-6 shadow-2xl shadow-violet-950/30 sm:p-10">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
          <ShieldCheck className="size-7" aria-hidden="true" />
        </div>

        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.16em] text-violet-300">
          Étude EDUCARE
        </p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">
          Consentement à participer
        </h1>
        <p className="mt-4 leading-7 text-slate-300">
          Avant d’utiliser EDUCARE, veuillez lire les renseignements suivants.
          Votre participation est volontaire.
        </p>

        <div className="mt-7 space-y-4 rounded-2xl border border-white/10 bg-black/20 p-5 sm:p-6">
          {[
            "EDUCARE recueille les activités nécessaires à la recherche : cours et concepts consultés, réponses aux exercices, progression et durée d’utilisation.",
            "Les données sont associées uniquement à votre code participant. N’inscrivez jamais votre nom, votre courriel ou votre numéro étudiant dans l’application.",
            "Ces données seront utilisées pour évaluer l’utilisabilité et l’efficacité pédagogique d’EDUCARE.",
            "Votre décision de participer ou non n’a aucune incidence sur vos notes ni sur votre relation avec le personnel enseignant.",
            "Vous pouvez cesser d’utiliser l’application à tout moment, sans avoir à vous justifier.",
          ].map((item) => (
            <div key={item} className="flex gap-3 text-sm leading-6 text-slate-200">
              <Check className="mt-1 size-4 shrink-0 text-violet-400" aria-hidden="true" />
              <p>{item}</p>
            </div>
          ))}
        </div>

        <label className="mt-7 flex cursor-pointer items-start gap-3 rounded-2xl border border-violet-400/30 bg-violet-500/10 p-4">
          <input
            type="checkbox"
            checked={hasConfirmed}
            onChange={(event) => setHasConfirmed(event.target.checked)}
            className="mt-1 size-5 shrink-0 accent-violet-600"
          />
          <span className="text-sm leading-6 text-slate-100">
            J’ai lu les renseignements ci-dessus, je comprends que ma
            participation est volontaire et j’accepte de participer à l’étude
            EDUCARE.
          </span>
        </label>

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <Button
            asChild
            type="button"
            variant="ghost"
            className="text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <Link href="/">Je ne souhaite pas participer</Link>
          </Button>

          <Button
            type="button"
            className="bg-violet-600 px-6 text-white hover:bg-violet-500"
            disabled={!hasConfirmed}
            onClick={onAccept}
          >
            J’accepte et je continue
          </Button>
        </div>
      </section>
    </main>
  )
}
