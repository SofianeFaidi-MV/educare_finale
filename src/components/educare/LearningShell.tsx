"use client"

import { useState } from "react"
import { LearningSidebar } from "@/components/educare/LearningSidebar"

export function LearningShell({
  children,
}: {
  children: React.ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <main className="relative min-h-dvh overflow-x-hidden bg-[#232323] bg-[radial-gradient(rgba(255,255,255,0.10)_1.3px,transparent_1.3px)] bg-[length:34px_34px] text-white md:h-screen md:overflow-hidden">
      <button
        type="button"
        onClick={() => setSidebarOpen((previous) => !previous)}
        className={`
          fixed top-4 z-50 flex h-11 w-11 items-center justify-center
          rounded-full border border-white/10 bg-[#252633]
          text-lg text-white shadow-xl transition-all duration-300
          hover:bg-violet-600
          ${
            sidebarOpen
              ? "left-[calc(min(85vw,315px)-3.5rem)] md:left-[260px]"
              : "left-4"
          }
        `}
        aria-label={
          sidebarOpen
            ? "Fermer le menu du parcours"
            : "Ouvrir le menu du parcours"
        }
        aria-expanded={sidebarOpen}
      >
        {sidebarOpen ? "◀" : "☰"}
      </button>

      {sidebarOpen ? (
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
        />
      ) : null}

      <div
        className={`
          fixed inset-y-0 left-0 z-40
          w-[min(315px,85vw)]
          transform transition-transform duration-300
          md:w-[315px]
          ${
            sidebarOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >
        <LearningSidebar />
      </div>

      <section
        className={`
          min-h-dvh min-w-0 transition-[margin] duration-300
          md:h-screen md:overflow-y-auto
          ${sidebarOpen ? "md:ml-[315px]" : "md:ml-0"}
        `}
      >
        {children}
      </section>
    </main>
  )
}