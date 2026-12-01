/**
 * Affiche un texte progressivement afin de simuler un effet de saisie.
 * Améliore l’expérience utilisateur en présentant les messages et explications
 * de manière dynamique et progressive.
 */

"use client"

import { useEffect, useState } from "react"

interface TypingTextProps {
  text: string
  speed?: number
}

export function TypingText({
  text,
  speed = 40,
}: TypingTextProps) {
  const [displayed, setDisplayed] = useState("")

  useEffect(() => {
    let index = 0

    const interval = setInterval(() => {
      setDisplayed(text.slice(0, index + 1))
      index++

      if (index >= text.length) {
        clearInterval(interval)
      }
    }, speed)

    return () => clearInterval(interval)
  }, [text, speed])

  return (
    <span>
      {displayed}
      {displayed.length < text.length && (
        <span className="animate-pulse">|</span>
      )}
    </span>
  )
}