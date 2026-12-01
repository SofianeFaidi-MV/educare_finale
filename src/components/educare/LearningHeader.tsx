/**
 * Affiche l’en-tête de la section d’apprentissage d’EDUCARE.
 */

"use client"

import { TopNavigation } from "@/components/educare/TopNavigation"
import { EducareSectionIcon } from "@/components/educare/EducareSectionIcon"
import { useEducare } from "@/context/EducareContext"

const labels = {
  "420-111": "Introduction à la programmation",
  "420-210": "Programmation orientée-objet",
  "420-112": "Création de sites web",
  python: "Programmation Python",
}

export function LearningHeader() {
  const { selectedCourse } = useEducare()

  return (
    <header className="border-b border-white/10 bg-[#1c1c1c]/95 px-4 py-4 pl-16 sm:px-6 sm:pl-20 lg:px-10 lg:pl-24">
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <div className="shrink-0">
          <EducareSectionIcon variant="journey" />
        </div>

        <div className="min-w-0">
          <h1 className="break-words text-xl font-bold leading-tight sm:text-2xl lg:text-3xl">
            {selectedCourse
              ? labels[selectedCourse as keyof typeof labels]
              : "EduCare — Parcours"}
          </h1>

          <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
            Parcours d’apprentissage personnalisé
          </p>
        </div>
      </div>

      <div className="mt-4 min-w-0 w-full overflow-x-auto pb-1">
        <TopNavigation />
      </div>
    </header>
  )
}
