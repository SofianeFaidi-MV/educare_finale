/**
 * Affiche un indicateur visuel de réflexion du chatbot EDUCARE.
 * Représente l’attente d’une réponse à l’aide du logo de l’application
 * et d’une animation simulant la saisie d’un message.
 */

"use client"

import Image from "next/image"

export function ThinkingBubble() {
  return (
    <div className="flex min-w-0 max-w-full items-center gap-2 py-1 sm:gap-3 sm:py-2">
      <Image
        src="/educare_logo_02.png"
        alt="EduCare"
        width={35}
        height={35}
        className="h-8 w-8 shrink-0 rounded-full bg-white sm:h-9 sm:w-9"
      />

      <div className="flex min-w-0 items-center gap-2">
        <span
          className="h-2 w-2 shrink-0 rounded-full bg-white"
          style={{
            animation: "typingBounce 1.2s infinite ease-in-out",
            animationDelay: "0s",
            opacity: 0.35,
          }}
        />

        <span
          className="h-2 w-2 shrink-0 rounded-full bg-white"
          style={{
            animation: "typingBounce 1.2s infinite ease-in-out",
            animationDelay: "0.2s",
            opacity: 0.35,
          }}
        />

        <span
          className="h-2 w-2 shrink-0 rounded-full bg-white"
          style={{
            animation: "typingBounce 1.2s infinite ease-in-out",
            animationDelay: "0.4s",
            opacity: 0.35,
          }}
        />
      </div>
    </div>
  )
}