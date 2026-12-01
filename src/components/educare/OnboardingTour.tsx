"use client"

import { useEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  GraduationCap,
  MessageCircleQuestion,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"

type OnboardingTourProps = {
  participantCode: string
  onClose: () => void
}

const steps = [
  {
    eyebrow: "Bienvenue dans EDUCARE",
    title: "Voici comment se déroule votre participation",
    description:
      "Cette courte présentation explique les étapes à suivre. Vous pouvez la parcourir maintenant ou la fermer à tout moment.",
    details: [
      "Utilisez uniquement votre code participant.",
      "Suivez les étapes dans l’ordre indiqué.",
      "Vos réponses sont associées à votre code pseudonyme.",
    ],
    icon: GraduationCap,
  },
  {
    eyebrow: "Étape 1",
    title: "Choisissez votre cours",
    description:
      "Choisissez le cours que vous souhaitez suivre. Après confirmation, ce choix sera conservé pour votre participation.",
    details: [
      "Vérifiez le code et le titre du cours avant de confirmer.",
      "Les deux autres cours deviendront inactifs.",
      "Demandez de l’aide au responsable si vous choisissez le mauvais cours.",
    ],
    icon: GraduationCap,
  },
  {
    eyebrow: "Étape 2",
    title: "Suivez le parcours d’apprentissage",
    description:
      "Choisissez le cours et le concept à étudier. Lisez l’explication, puis réalisez les exercices proposés.",
    details: [
      "Consultez l’explication et le mini-exemple.",
      "Répondez au QCM, au vrai ou faux et au code à compléter.",
      "Utilisez les indices et la rétroaction pour comprendre vos erreurs.",
    ],
    icon: BookOpen,
  },
  {
    eyebrow: "Pendant l’apprentissage",
    title: "Demandez de l’aide et expérimentez",
    description:
      "La conversation vous permet de poser des questions sur le cours. L’éditeur de code vous aide à tester et modifier les exemples.",
    details: [
      "Posez une question précise lorsque vous êtes bloqué.",
      "Testez le code pour observer son résultat.",
      "Essayez de corriger une erreur avant de demander la solution.",
    ],
    icon: MessageCircleQuestion,
  },
] as const

export function OnboardingTour({ participantCode, onClose }: OnboardingTourProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const step = steps[currentStep]
  const StepIcon = step.icon
  const isFirstStep = currentStep === 0
  const isLastStep = currentStep === steps.length - 1

  useEffect(() => {
    titleRef.current?.focus()
  }, [currentStep])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose()
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onClose])

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#11121a] px-4 py-8 text-white">
      <section
        className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-violet-500/30 bg-[#1b1c27] shadow-2xl shadow-violet-950/30"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
        aria-describedby="onboarding-description"
      >
        <div className="h-1.5 bg-slate-800" aria-hidden="true">
          <div
            className="h-full bg-gradient-to-r from-violet-600 to-fuchsia-500 transition-[width] duration-300"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-4 top-5 text-slate-300 hover:bg-white/10 hover:text-white"
          onClick={onClose}
          aria-label="Fermer les instructions"
        >
          <X />
        </Button>

        <div className="px-6 pb-7 pt-10 sm:px-10 sm:pb-9">
          <div className="mb-7 flex items-center justify-between gap-4 pr-10">
            <span className="text-sm font-medium text-violet-300">
              Participant {participantCode}
            </span>
            <span className="text-sm text-slate-400">
              {currentStep + 1} / {steps.length}
            </span>
          </div>

          <div className="mb-6 flex size-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
            <StepIcon className="size-7" aria-hidden="true" />
          </div>

          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-violet-300">
            {step.eyebrow}
          </p>
          <h1
            id="onboarding-title"
            ref={titleRef}
            tabIndex={-1}
            className="mt-2 text-2xl font-semibold outline-none sm:text-3xl"
          >
            {step.title}
          </h1>
          <p
            id="onboarding-description"
            className="mt-4 text-base leading-7 text-slate-300"
          >
            {step.description}
          </p>

          <ul className="mt-6 space-y-3">
            {step.details.map((detail) => (
              <li key={detail} className="flex gap-3 text-sm leading-6 text-slate-200">
                <Check className="mt-1 size-4 shrink-0 text-violet-400" aria-hidden="true" />
                <span>{detail}</span>
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-col-reverse gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
            <Button
              type="button"
              variant="ghost"
              className="text-slate-300 hover:bg-white/10 hover:text-white sm:mr-auto"
              onClick={onClose}
            >
              Ignorer les instructions
            </Button>

            {!isFirstStep ? (
              <Button
                type="button"
                variant="outline"
                className="border-slate-600 bg-transparent text-white hover:bg-white/10 hover:text-white"
                onClick={() => setCurrentStep((value) => value - 1)}
              >
                <ArrowLeft />
                Précédent
              </Button>
            ) : null}

            <Button
              type="button"
              className="bg-violet-600 px-5 text-white hover:bg-violet-500"
              onClick={() => {
                if (isLastStep) {
                  onClose()
                  return
                }

                setCurrentStep((value) => value + 1)
              }}
            >
              {isLastStep ? "Commencer" : "Suivant"}
              {isLastStep ? <Check /> : <ArrowRight />}
            </Button>
          </div>

          <div className="mt-6 flex justify-center gap-2" aria-label="Progression des instructions">
            {steps.map((item, index) => (
              <span
                key={item.title}
                className={`h-2 rounded-full transition-all ${
                  index === currentStep ? "w-7 bg-violet-400" : "w-2 bg-slate-600"
                }`}
                aria-hidden="true"
              />
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
