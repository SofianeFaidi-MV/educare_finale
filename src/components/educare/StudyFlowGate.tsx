"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { CourseSelector } from "@/components/educare/CourseSelector"
import { useEducare } from "@/context/EducareContext"

export function StudyFlowGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { selectedCourse } = useEducare()
  const protectsCourseArea =
    pathname === "/learning" ||
    pathname.startsWith("/learning/") ||
    pathname === "/chat" ||
    pathname.startsWith("/chat/") ||
    pathname === "/dashboard"

  if (!protectsCourseArea) return children
  if (selectedCourse) return children

  return (
    <main className="min-h-screen bg-[#11121a] px-6 py-16 text-white">
      <section className="mx-auto max-w-3xl rounded-2xl border border-violet-500/30 bg-[#1b1c27] p-8">
        <h1 className="text-3xl font-bold">Choisissez votre cours</h1>
        <p className="mt-3 text-slate-300">
          Sélectionnez un cours avant d’accéder à l’apprentissage.
        </p>
        <div className="mt-6">
          <CourseSelector />
        </div>
        {selectedCourse ? (
          <Link
            href="/learning"
            className="mt-6 inline-block rounded-xl bg-violet-600 px-5 py-3 font-semibold"
          >
            Commencer l’apprentissage
          </Link>
        ) : null}
      </section>
    </main>
  )
}
