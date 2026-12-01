"use client"

import { useEffect } from "react"
import { useEducare } from "@/context/EducareContext"

const TEACHER_PROFILE = "ENSEIGNANT"

export function ParticipantGate({ children }: { children: React.ReactNode }) {
  const {
    hasHydrated,
    participantCode,
    selectedCourse,
    setParticipantCode,
    setSelectedCourse,
  } = useEducare()

  useEffect(() => {
    if (hasHydrated && !participantCode) setParticipantCode(TEACHER_PROFILE)
    if (hasHydrated && !selectedCourse) setSelectedCourse("420-111")
  }, [
    hasHydrated,
    participantCode,
    selectedCourse,
    setParticipantCode,
    setSelectedCourse,
  ])

  if (!hasHydrated || !participantCode || !selectedCourse) {
    return (
      <div
        className="min-h-screen bg-[#11121a]"
        role="status"
        aria-label="Chargement de l’application"
        aria-busy="true"
      />
    )
  }

  return children
}
