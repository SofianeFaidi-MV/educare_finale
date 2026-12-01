/**
 * Affiche la navigation pédagogique des parcours d’apprentissage d’EDUCARE.
 * Permet la sélection des cours, le suivi de la progression, la consultation
 * des récompenses obtenues et l’accès aux fonctionnalités principales.
 */

"use client"

import { isCourseUnderMaintenance } from "@/lib/course-availability"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { useEducare } from "@/context/EducareContext"
import type { CourseId } from "@/lib/learning-paths"
import Image from "next/image"

const courses: { id: CourseId; label: string }[] = [
  { id: "420-111", label: "420-111 - Introduction à la programmation" },
  { id: "420-210", label: "420-210 - Programmation orientée-objet" },
  { id: "420-112", label: "420-112 - Création de sites web" },
  { id: "python", label: "Programmation Python" },
]

export function LearningSidebar() {
  const {
    selectedCourse,
    setSelectedCourse,
    courseLocked,
    progressByCourse,
  } = useEducare()

  const activeProgress = selectedCourse
    ? progressByCourse[selectedCourse]
    : null

return (
  <aside className="sticky top-0 h-screen border-r border-white/10 bg-[#252633] px-6 py-8">
    <div className="flex h-full flex-col">
      <div className="mb-8 text-center">
          <div className="relative mx-auto w-fit">
            <Image
              src="/educare_logo_SansTexte.png"
              alt="EduCare"
              width={100}
              height={140}
              priority
              className="rounded-[15px]"
            />

            <span
              className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold tracking-wide text-zinc-400"
              title="Copyright SFC"
            >
              © SFC
            </span>
          </div>
        </div>

      <nav className="space-y-4">
        {courses.map((course) => {
          const underMaintenance = isCourseUnderMaintenance(course.id)
          return (
            <Button
              key={course.id}
              disabled={underMaintenance || (courseLocked && selectedCourse !== course.id)}
              onClick={() => {
                setSelectedCourse(course.id)
              }}
              variant="outline"
              className={
                selectedCourse === course.id
                  ? "h-auto w-full whitespace-normal rounded-xl border-green-400 bg-green-600/30 px-4 py-4 text-white"
                  : courseLocked
                    ? "h-auto w-full cursor-not-allowed whitespace-normal rounded-xl border-white/10 bg-transparent px-4 py-4 text-zinc-500 opacity-45"
                  : "h-auto w-full whitespace-normal rounded-xl border-white/15 bg-transparent px-4 py-4 text-white hover:bg-white/10"
              }
            >
              {underMaintenance ? `${course.label} · En maintenance` : courseLocked && selectedCourse !== course.id ? `🔒 ${course.label}` : course.label}
            </Button>
          )
        })}
      </nav>

      <div className="mt-10 space-y-4">
        <h2 className="text-xl font-bold">Progression</h2>
        <Progress value={activeProgress?.progress ?? 0} />
        <p className="text-sm font-semibold">Progression : {activeProgress?.progress ?? 0}%</p>
        <p className="text-sm font-semibold">Questions posées : {activeProgress?.questions ?? 0}</p>
        <p className="text-sm font-semibold">Concepts terminés : {activeProgress?.currentStep ?? 0}</p>
        <p className="text-sm font-semibold">Temps passé : {activeProgress?.studyTime ?? 0} s</p>
      </div>

      <div className="mt-8">
        <h3 className="mb-3 text-sm font-bold text-zinc-300">Récompenses</h3>

        <div className="flex flex-wrap gap-3">
          {activeProgress?.badges?.map((badge) => (
            <div
              key={badge}
              className="rounded-full border border-violet-400/70 bg-violet-600/20 px-4 py-2 text-sm font-bold text-white shadow-[0_0_25px_rgba(139,92,246,0.45)]"
            >
              🏅 {badge}
            </div>
          ))}
        </div>
      </div>

    </div>
  </aside>
)
}
