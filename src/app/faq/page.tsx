import Link from "next/link"
import { HelpCircle } from "lucide-react"

import { Button } from "@/components/ui/button"

const questions = [
  [
    "Qu’est-ce qu’EDUCARE ?",
    "EDUCARE est un accompagnateur pédagogique conçu pour soutenir les étudiants en techniques de l’informatique. Il propose des explications contextualisées, des activités d’apprentissage et un accompagnement adapté à la progression de l’apprenant.",
  ],
  [
    "Comment EDUCARE utilise-t-il les contenus de cours ?",
    "EDUCARE s’appuie sur les contenus pédagogiques associés aux cours afin de produire des explications et des activités directement liées aux concepts étudiés.",
  ],
  [
    "À quoi sert mon code participant ?",
    "Le code participant permet d’associer les activités d’apprentissage à un identifiant pseudonyme sans utiliser votre nom, votre courriel ou votre numéro étudiant.",
  ],
  [
    "Quelles données sont recueillies ?",
    "EDUCARE peut recueillir les cours et les concepts consultés, les réponses aux exercices, la progression et la durée d’utilisation nécessaires à la recherche.",
  ],
  [
    "Est-ce que l’utilisation d’EDUCARE influence mes notes ?",
    "Non. Votre décision de participer ou non à l’étude n’a aucune incidence sur vos notes.",
  ],
  [
    "Puis-je arrêter de participer ?",
    "Oui. La participation est volontaire et vous pouvez cesser d’utiliser l’application à tout moment.",
  ],
] as const

export default function FAQPage() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-black px-4 py-10 text-white">

      <section
        className="
          relative z-10 mx-auto w-full max-w-3xl
          rounded-3xl border border-violet-400/50
          bg-[#171620]/75 p-6
          shadow-[0_0_60px_rgba(109,40,217,0.28)]
          backdrop-blur-md sm:p-10
        "
      >
        <div className="flex size-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
          <HelpCircle className="size-7" aria-hidden="true" />
        </div>

        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.16em] text-violet-300">
          EDUCARE
        </p>

        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">
          Foire aux questions
        </h1>

        <p className="mt-4 leading-7 text-slate-300">
          Retrouvez ici les réponses aux principales questions concernant
          l’utilisation d’EDUCARE et la participation à l’étude.
        </p>

        <div className="mt-8 space-y-4">
          {questions.map(([question, answer]) => (
            <details
              key={question}
              className="
                group rounded-2xl border border-violet-400/20
                bg-black/35 p-5
                transition-all duration-300
                hover:border-violet-400/60
                hover:bg-violet-950/20
                hover:shadow-[0_0_24px_rgba(139,92,246,0.12)]
                open:border-violet-400/50
                open:bg-violet-950/20
              "
            >
              <summary className="cursor-pointer list-none font-semibold text-slate-100">
                <span className="flex items-center justify-between gap-4">
                  <span>{question}</span>

                  <span
                    aria-hidden="true"
                    className="text-xl text-violet-400 transition-transform duration-300 group-open:rotate-45"
                  >
                    +
                  </span>
                </span>
              </summary>

              <p className="mt-4 border-t border-violet-400/15 pt-4 text-sm leading-6 text-slate-300">
                {answer}
              </p>
            </details>
          ))}
        </div>

        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button
            asChild
            variant="ghost"
            className="text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <Link href="/">Retour à l’accueil</Link>
          </Button>

          <Button
            asChild
            className="
              bg-violet-600 px-6 text-white
              shadow-lg shadow-violet-900/30
              hover:bg-violet-500
            "
          >
            <Link href="/home">Entrer dans EDUCARE</Link>
          </Button>
        </div>
      </section>
    </main>
  )
}