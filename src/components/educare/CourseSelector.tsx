"use client"

import { isCourseUnderMaintenance } from "@/lib/course-availability"
import { Button } from "@/components/ui/button"
import { useEducare } from "@/context/EducareContext"
import type { CourseId } from "@/lib/learning-paths"

const courses: { id: CourseId; label: string }[] = [
  { id: "420-111", label: "Introduction à la programmation" },
  { id: "420-210", label: "Programmation orientée objet" },
  { id: "420-112", label: "Création de sites web" },
  { id: "python", label: "Programmation Python" },
]

export function CourseSelector({
  onCourseSelected,
}: {
  onCourseSelected?: (course: CourseId) => void
}) {
  const { selectedCourse, setSelectedCourse } = useEducare()

  function handleCourseSelection(course: CourseId) {
    if (isCourseUnderMaintenance(course)) return
    setSelectedCourse(course)
    onCourseSelected?.(course)
  }

  return (
    <div className="w-full overflow-hidden">
      <div className="flex w-full gap-2 overflow-x-auto pb-1">
        {courses.map((course) => {
          const underMaintenance = isCourseUnderMaintenance(course.id)
          const isSelected = selectedCourse === course.id

          return (
            <Button
              key={course.id}
              type="button"
              onClick={() => handleCourseSelection(course.id)}
              disabled={underMaintenance}
              aria-pressed={isSelected}
              title={course.label}
              className={
                isSelected
                  ? `
                      h-14 min-h-14 min-w-[150px] flex-1
                      rounded-xl border border-violet-300
                      bg-gradient-to-r from-violet-700 to-violet-600
                      px-3 py-2 text-white
                      shadow-[0_5px_18px_rgba(124,58,237,0.30)]
                      transition
                    `
                  : `
                      h-14 min-h-14 min-w-[150px] flex-1
                      rounded-xl border border-violet-400/20
                      bg-[#252633] px-3 py-2 text-slate-200
                      transition
                      hover:border-violet-400/60
                      hover:bg-[#303142]
                      hover:text-white
                    `
              }
            >
              <span className="flex w-full min-w-0 items-center justify-between gap-2">
                <span className="min-w-0 text-left">
                  <span className="block text-[10px] font-bold uppercase tracking-wide text-violet-300">
                    {underMaintenance ? "En maintenance" : course.id === "python" ? "Cours Python" : course.id}
                  </span>

                  <span className="mt-0.5 block truncate text-xs font-semibold sm:text-sm">
                    {course.label}
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className={
                    isSelected
                      ? "flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-violet-700"
                      : "flex size-6 shrink-0 items-center justify-center rounded-full border border-white/10 text-xs text-violet-300"
                  }
                >
                  {isSelected ? "✓" : "›"}
                </span>
              </span>
            </Button>
          )
        })}
      </div>
    </div>
  )
}