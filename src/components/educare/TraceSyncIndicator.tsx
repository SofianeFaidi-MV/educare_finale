"use client"

import { useEffect, useRef, useState } from "react"
import { CloudOff, X } from "lucide-react"
import { TRACE_SYNC_FAILED_EVENT } from "@/lib/research-traces"

const AUTO_HIDE_DELAY_MS = 8_000

export function TraceSyncIndicator() {
  const [isVisible, setIsVisible] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    function showIndicator() {
      setIsVisible(true)

      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      timeoutRef.current = setTimeout(() => {
        setIsVisible(false)
        timeoutRef.current = null
      }, AUTO_HIDE_DELAY_MS)
    }

    window.addEventListener(TRACE_SYNC_FAILED_EVENT, showIndicator)

    return () => {
      window.removeEventListener(TRACE_SYNC_FAILED_EVENT, showIndicator)
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  if (!isVisible) return null

  return (
    <aside
      className="fixed bottom-4 left-4 z-[60] flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-full border border-amber-300/30 bg-[#28251d]/95 px-4 py-2.5 text-xs text-amber-50 shadow-xl shadow-black/30 backdrop-blur-md sm:text-sm"
      role="status"
      aria-live="polite"
    >
      <CloudOff className="size-4 shrink-0 text-amber-300" aria-hidden="true" />
      <span>
        <strong>Données non synchronisées.</strong>{" "}
        <span className="text-amber-100/75">L’apprentissage continue.</span>
      </span>
      <button
        type="button"
        onClick={() => setIsVisible(false)}
        className="rounded-full p-1 text-amber-100/60 transition hover:bg-white/10 hover:text-white"
        aria-label="Fermer l’indicateur de synchronisation"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </aside>
  )
}
