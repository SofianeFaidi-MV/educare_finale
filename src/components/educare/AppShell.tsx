/**
 * Définit la structure principale de l’interface EDUCARE.
 * Affiche la barre latérale de navigation, les indicateurs de progression,
 * les badges et la zone de contenu principale de l’application.
 */

"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { useEducare } from "@/context/EducareContext"

const modules = [
  "420-111 - Introduction à la programmation",
  "420-210 - Programmation orientée-objet",
  "420-112 - Création de sites web",
  "Programmation Python",
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const { clearParticipantCode } = useEducare()

  return (
    <main className="min-h-screen bg-[#232323] bg-[radial-gradient(rgba(255,255,255,0.10)_1.3px,transparent_1.3px)] bg-[length:34px_34px] text-white">
      <div className="grid min-h-screen grid-cols-[315px_1fr]">
        <aside className="border-r border-white/10 bg-[#252633] px-6 py-8">
          <div className="mb-8 text-center">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-2xl bg-white text-2xl font-black text-black">
              EduCare
            </div>
          </div>

          <nav className="space-y-4">
            {modules.map((module) => (
              <Button
                key={module}
                variant="outline"
                className="h-auto w-full whitespace-normal rounded-xl border-white/15 bg-transparent px-4 py-4 text-white hover:bg-white/10"
              >
                {module}
              </Button>
            ))}
          </nav>

          <div className="mt-10 space-y-4">
            <h2 className="text-xl font-bold">Progression</h2>
            <Progress value={0} />
            <p className="text-sm font-semibold">Progression : 0%</p>
            <p className="text-sm font-semibold">Questions posées : 0</p>
            <p className="text-sm font-semibold">Exercices réalisés : 3</p>
            <p className="text-sm font-semibold">Temps passé : 0 min 0 s</p>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            <Badge variant="secondary">Débutant</Badge>
            <Badge variant="secondary">Motivé</Badge>
          </div>

          <Button
            asChild
            variant="outline"
            className="mt-8 w-full border-white/15 bg-transparent text-white hover:bg-white/10"
          >
            <Link
              href="/"
              onClick={(event) => {
                event.preventDefault()
                clearParticipantCode()
              }}
            >
              🚪 Déconnexion
            </Link>
          </Button>
        </aside>

        <section className="min-h-screen">{children}</section>
      </div>
    </main>
  )
}
