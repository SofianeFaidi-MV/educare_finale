"use client"

import { useEffect } from "react"
import { AlertTriangle, X } from "lucide-react"
import { Button } from "@/components/ui/button"

type ConfirmDialogProps = {
  open: boolean
  title: string
  description: React.ReactNode
  confirmLabel: string
  cancelLabel?: string
  busy?: boolean
  tone?: "default" | "danger"
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Annuler",
  busy = false,
  tone = "default",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onCancel()
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [busy, onCancel, open])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onCancel()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="educare-dialog-title"
        className="relative w-full max-w-lg rounded-2xl border border-violet-500/40 bg-[#1b1c27] p-6 text-white shadow-[0_24px_80px_rgba(0,0,0,0.55)]"
      >
        <button
          type="button"
          aria-label="Fermer"
          disabled={busy}
          onClick={onCancel}
          className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
        >
          <X className="size-5" />
        </button>

        <div className="flex items-start gap-4 pr-8">
          <div className="rounded-xl bg-violet-500/15 p-3 text-violet-300">
            <AlertTriangle className="size-6" aria-hidden="true" />
          </div>
          <div>
            <h2 id="educare-dialog-title" className="text-2xl font-bold">
              {title}
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-6 text-slate-300">
              {description}
            </div>
          </div>
        </div>

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={onCancel}
            className="border-[#4a4b5c] bg-[#252633] text-white hover:bg-[#303142]"
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={
              tone === "danger"
                ? "bg-red-600 text-white hover:bg-red-500"
                : "bg-violet-600 text-white hover:bg-violet-500"
            }
          >
            {busy ? "Enregistrement…" : confirmLabel}
          </Button>
        </div>
      </section>
    </div>
  )
}
