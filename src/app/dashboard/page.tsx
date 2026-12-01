"use client"

import { isCourseUnderMaintenance } from "@/lib/course-availability"
import Link from "next/link"
import { BookOpenCheck, ChartNoAxesCombined, Clock3, MessageCircleQuestion, Route } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { TopNavigation } from "@/components/educare/TopNavigation"
import { useEducare } from "@/context/EducareContext"
import { learningPaths, type CourseId } from "@/lib/learning-paths"

const COURSE_LABELS: Record<CourseId, string> = {
  "420-111": "Introduction à la programmation",
  "420-210": "Programmation orientée objet",
  "420-112": "Création de sites Web",
  python: "Programmation Python",
}
const COURSES = Object.keys(learningPaths) as CourseId[]

function getEncouragement(progress: number) {
  if (progress >= 100) return "Excellent travail! Tu as terminé ce parcours."
  if (progress >= 50) return "Tu as franchi plus de la moitié du parcours. Continue ainsi!"
  if (progress > 0) return "Bon début! Chaque concept terminé te rapproche de ton objectif."
  return "Ce parcours est prêt lorsque tu souhaiteras le commencer."
}

export default function DashboardPage() {
  const { participantCode, selectedCourse, setSelectedCourse, courseLocked, progressByCourse } = useEducare()
  const activeCourses = selectedCourse ? [selectedCourse] : COURSES
  const totalConcepts = activeCourses.reduce((sum, course) => sum + learningPaths[course].length, 0)
  const completedConcepts = activeCourses.reduce(
    (sum, course) => sum + Math.min(progressByCourse[course].currentStep, learningPaths[course].length),
    0
  )
  const totalQuestions = activeCourses.reduce((sum, course) => sum + progressByCourse[course].questions, 0)
  const totalStudyTime = activeCourses.reduce((sum, course) => sum + progressByCourse[course].studyTime, 0)
  const overallProgress = Math.round((completedConcepts / totalConcepts) * 100)

  return (
    <main className="min-h-screen bg-[#232323] bg-[radial-gradient(rgba(255,255,255,0.10)_1.3px,transparent_1.3px)] bg-[length:34px_34px] p-6 text-white md:p-10">
      <TopNavigation />
      <section className="mx-auto mt-10 max-w-6xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-violet-300">Participant {participantCode}</p>
        <h1 className="mt-2 text-4xl font-black">Ma progression</h1>
        <p className="mt-3 text-zinc-300">Consulte ta progression dans le cours choisi pour cette participation.</p>

        <Card className="mt-8 border-violet-400/30 bg-white/5 text-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ChartNoAxesCombined className="size-5 text-violet-300" aria-hidden="true" />Vue d’ensemble</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between gap-4">
              <p className="text-zinc-300">Progression dans le cours sélectionné</p>
              <p className="text-3xl font-black text-violet-300">{overallProgress}%</p>
            </div>
            <Progress value={overallProgress} className="mt-4" />
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <SummaryCard icon={BookOpenCheck} label="Concepts terminés" value={`${completedConcepts}/${totalConcepts}`} color="text-emerald-300" />
              <SummaryCard icon={MessageCircleQuestion} label="Questions posées" value={String(totalQuestions)} color="text-sky-300" />
              <SummaryCard icon={Clock3} label="Temps d’apprentissage" value={`${Math.floor(totalStudyTime / 60)} min`} detail={`${totalStudyTime % 60} secondes`} color="text-amber-300" />
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {COURSES.map((course) => {
            const progress = progressByCourse[course]
            const concepts = learningPaths[course]
            const mastered = concepts.slice(0, progress.currentStep)
            const nextConcept = concepts[progress.currentStep]
            const underMaintenance = isCourseUnderMaintenance(course)
            const isInactive = courseLocked && selectedCourse !== course
            return (
              <Card key={course} className={selectedCourse === course ? "border-violet-400/60 bg-violet-500/10 text-white" : isInactive ? "border-white/5 bg-white/[0.02] text-zinc-500 opacity-45" : "border-white/10 bg-white/5 text-white"}>
                <CardHeader>
                  <p className="text-sm font-semibold text-violet-300">{course}</p>
                  <CardTitle className="text-xl">{COURSE_LABELS[course]}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-300">{Math.min(progress.currentStep, concepts.length)}/{concepts.length} concepts</span>
                    <strong className="text-xl text-violet-200">{progress.progress}%</strong>
                  </div>
                  <Progress value={progress.progress} className="mt-3" />
                  <p className="mt-4 min-h-12 text-sm text-zinc-300">{getEncouragement(progress.progress)}</p>
                  <div className="mt-4 flex min-h-8 flex-wrap gap-2">
                    {mastered.map((concept) => <Badge key={concept.key} className="bg-emerald-600/90">{concept.label}</Badge>)}
                  </div>
                  <p className="mt-5 text-sm text-zinc-300">
                    {nextConcept ? <>Prochaine étape : <strong className="text-white">{nextConcept.label}</strong></> : "Parcours terminé"}
                  </p>
                  {underMaintenance ? (
                    <p className="mt-4 text-sm font-semibold">En maintenance</p>
                  ) : isInactive ? (
                    <p className="mt-4 text-sm font-semibold">🔒 Cours inactif pour cette participation</p>
                  ) : (
                    <Link href="/learning" onClick={() => setSelectedCourse(course)} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold hover:bg-violet-500">
                      <Route className="size-4" aria-hidden="true" />{nextConcept ? "Continuer ce cours" : "Revoir ce cours"}
                    </Link>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>
    </main>
  )
}

function SummaryCard({ icon: Icon, label, value, detail, color }: { icon: typeof BookOpenCheck; label: string; value: string; detail?: string; color: string }) {
  return (
    <Card className="border-white/10 bg-white/5 text-white">
      <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Icon className={`size-5 ${color}`} aria-hidden="true" />{label}</CardTitle></CardHeader>
      <CardContent><p className={`text-3xl font-black ${color}`}>{value}</p>{detail ? <p className="mt-1 text-sm text-zinc-400">{detail}</p> : null}</CardContent>
    </Card>
  )
}
