"use client"

import Link from "next/link"
import { Compass } from "lucide-react"
import { CourseSelector } from "@/components/educare/CourseSelector"
import { useEducare } from "@/context/EducareContext"
import { learningPaths, type CourseId } from "@/lib/learning-paths"

export default function HomePage() {
  const { selectedCourse, progressByCourse, learningStateByCourse } = useEducare()
  const progress = selectedCourse
    ? progressByCourse[selectedCourse as CourseId]
    : null
  const learningState = selectedCourse
    ? learningStateByCourse[selectedCourse as CourseId]
    : null
  const totalConcepts = selectedCourse
    ? learningPaths[selectedCourse as CourseId].length
    : 0
  const completedConcepts = progress?.currentStep ?? 0
  const hasStarted = Boolean(
    completedConcepts > 0 ||
      learningState?.hasStartedLearning ||
      Object.values(learningState?.conceptStates ?? {}).some(
        (state) => state.hasStartedLearning
      )
  )
  const completed = totalConcepts > 0 && completedConcepts >= totalConcepts
  const actionLabel = completed
    ? "Revoir le parcours"
    : hasStarted
      ? "Poursuivre l’apprentissage"
      : "Commencer l’apprentissage"

  return (
    <main className="min-h-screen bg-[#232323] bg-[radial-gradient(rgba(255,255,255,0.10)_1.3px,transparent_1.3px)] bg-[length:34px_34px] text-white">
      <section className="mx-auto max-w-6xl px-8 py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-300">
          Version enseignants
        </p>
        <h1 className="mt-3 text-6xl font-bold">Bienvenue dans EduCare</h1>
        <p className="mt-4 text-xl text-zinc-300">
          Choisissez librement un cours pour examiner la conversation, les explications et les exercices.
        </p>

        <div className="sticky top-20 z-40 -mx-4 mt-8 border-y border-violet-400/15 bg-[#232323]/95 px-4 py-4 shadow-xl shadow-black/30 backdrop-blur-xl sm:rounded-3xl sm:border">
          <CourseSelector />
        </div>

        <div className="mt-10 flex justify-center">
          {selectedCourse ? (
            <Link
              href="/learning"
              className="w-full max-w-md rounded-xl border border-violet-500/50 bg-[#111111] p-6 text-center text-lg font-semibold transition hover:border-violet-400 hover:bg-violet-950/30"
            >
              <span className="inline-flex items-center justify-center gap-3">
                <Compass className="size-6" aria-hidden="true" />
                <span>{actionLabel}</span>
              </span>
            </Link>
          ) : (
            <p className="w-full max-w-md rounded-xl border border-white/10 bg-black/20 p-5 text-center text-zinc-400">
              Choisissez un cours pour commencer.
            </p>
          )}
        </div>
      </section>
    </main>
  )
}
