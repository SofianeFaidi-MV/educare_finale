"use client"

import { useEffect, useRef } from "react"
import { useEducare } from "@/context/EducareContext"
import { recordLearningTrace } from "@/lib/research-traces"

const CHECKPOINT_MS = 60_000
const MIN_RECORDED_DURATION_MS = 1_000

export function ResearchSessionTracker() {
  const { hasHydrated, participantCode, selectedCourse } = useEducare()
  const activeSince = useRef<number | null>(null)

  useEffect(() => {
    if (!hasHydrated || !participantCode || !selectedCourse) return

    const code = participantCode
    const course = selectedCourse

    function startActivePeriod() {
      if (document.visibilityState === "visible" && activeSince.current === null) {
        activeSince.current = Date.now()
      }
    }

    function consumeActiveDuration() {
      if (activeSince.current === null) return 0

      const durationMs = Date.now() - activeSince.current
      activeSince.current = document.visibilityState === "visible" ? Date.now() : null
      return durationMs
    }

    function sendDuration(useBeacon = false) {
      const durationMs = consumeActiveDuration()
      if (durationMs < MIN_RECORDED_DURATION_MS) return

      const trace = {
        participantCode: code,
        eventType: "study_time_recorded" as const,
        course,
        concept: "",
        durationMs,
      }

      if (useBeacon) {
        navigator.sendBeacon(
          "/api/traces",
          new Blob([JSON.stringify(trace)], { type: "application/json" })
        )
        return
      }

      void recordLearningTrace(trace)
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "hidden") {
        sendDuration(true)
      } else {
        startActivePeriod()
      }
    }

    function handlePageHide() {
      sendDuration(true)
    }

    startActivePeriod()
    const checkpoint = window.setInterval(() => sendDuration(), CHECKPOINT_MS)
    document.addEventListener("visibilitychange", handleVisibilityChange)
    window.addEventListener("pagehide", handlePageHide)

    return () => {
      window.clearInterval(checkpoint)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      window.removeEventListener("pagehide", handlePageHide)
      sendDuration()
      activeSince.current = null
    }
  }, [hasHydrated, participantCode, selectedCourse])

  return null
}
