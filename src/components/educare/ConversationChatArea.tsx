/**
 * Composant principal de l’interface conversationnelle d’EDUCARE.
 * Coordonne les interactions entre l’apprenant et le chatbot, le rendu
 * des explications, ainsi que l’édition et l’exécution de code directement
 * dans les réponses pédagogiques.
 */

"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { useEducare } from "@/context/EducareContext"
import { getMockChatResponse } from "@/lib/mock-chat"
import MarkdownRenderer from "@/components/educare/MarkdownRenderer"
import { CodeEditor } from "@/components/educare/CodeEditor"
import { ThinkingBubble } from "@/components/educare/ThinkingBubble"
import type { CourseId } from "@/lib/learning-paths"

type Message = {
  role: "user" | "assistant"
  text: string
}

type SupportedLanguage =
  | "java"
  | "python"
  | "html"
  | "css"
  | "javascript"

type ExtractedCodeBlock = {
  language: SupportedLanguage
  code: string
}

/**
 * Détermine si un bloc ressemble davantage à une sortie console
 * qu'à du véritable code exécutable.
 */
function isProbablyConsoleOutput(code: string) {
  const lower = code.toLowerCase()

  const containsExecutableCode =
    lower.includes("class ") ||
    lower.includes("public static void main") ||
    lower.includes("system.out.print") ||
    lower.includes("console.log(") ||
    lower.includes("print(") ||
    lower.includes("def ") ||
    lower.includes("function ")

  if (containsExecutableCode) return false

  return (
    code.includes("Nom :") ||
    code.includes("Âge :") ||
    code.includes("Ville :") ||
    code.includes("Erreur :") ||
    code.includes("Sortie :") ||
    code.includes("Résultat :")
  )
}

/**
 * Vérifie qu'un bloc Java contient suffisamment d'éléments
 * pour être considéré comme un exemple de code.
 */
function isValidJavaExample(code: string) {
  const lower = code.toLowerCase()

  if (isProbablyConsoleOutput(code)) return false

  return (
    lower.includes("class ") ||
    lower.includes("public static void main") ||
    lower.includes("system.out.println") ||
    lower.includes("system.out.print") ||
    lower.includes("if (") ||
    lower.includes("for (") ||
    lower.includes("while (") ||
    lower.includes("string ") ||
    lower.includes("int ") ||
    lower.includes("double ") ||
    lower.includes("boolean ") ||
    lower.includes("new ")
  )
}

/**
 * Vérifie qu'un bloc Python ressemble à du code.
 */
function isValidPythonExample(code: string) {
  const lower = code.toLowerCase()

  if (isProbablyConsoleOutput(code)) return false

  return (
    lower.includes("print(") ||
    lower.includes("def ") ||
    lower.includes("for ") ||
    lower.includes("while ") ||
    lower.includes("if ") ||
    lower.includes("=")
  )
}

/**
 * Vérifie qu'un bloc HTML ressemble à une structure HTML.
 */
function isValidHtmlExample(code: string) {
  const lower = code.toLowerCase()

  return (
    lower.includes("<!doctype html") ||
    lower.includes("<html") ||
    lower.includes("<body") ||
    lower.includes("<h1") ||
    lower.includes("<p") ||
    lower.includes("<div") ||
    lower.includes("<a ") ||
    lower.includes("<img")
  )
}

/**
 * Vérifie qu'un bloc CSS contient une déclaration CSS.
 */
function isValidCssExample(code: string) {
  return code.includes("{") && code.includes("}")
}

/**
 * Vérifie qu'un bloc JavaScript ressemble à du code.
 */
function isValidJavascriptExample(code: string) {
  const lower = code.toLowerCase()

  if (isProbablyConsoleOutput(code)) return false

  return (
    lower.includes("console.log(") ||
    lower.includes("function ") ||
    lower.includes("const ") ||
    lower.includes("let ") ||
    lower.includes("var ") ||
    lower.includes("if (") ||
    lower.includes("for (") ||
    lower.includes("while (")
  )
}

/**
 * Extrait les blocs de code Markdown présents dans une réponse.
 */
function extractCodeBlocks(text: string): ExtractedCodeBlock[] {
  const matches = [...text.matchAll(/```(\w+)?\n([\s\S]*?)```/g)]

  return matches
    .map((match) => {
      const language = (match[1] || "").toLowerCase()
      const code = (match[2] || "").trim()

      if (!code) return null

      if (language === "java" && isValidJavaExample(code)) {
        return {
          language: "java" as const,
          code,
        }
      }

      if (language === "python" && isValidPythonExample(code)) {
        return {
          language: "python" as const,
          code,
        }
      }

      if (language === "html" && isValidHtmlExample(code)) {
        return {
          language: "html" as const,
          code,
        }
      }

      if (language === "css" && isValidCssExample(code)) {
        return {
          language: "css" as const,
          code,
        }
      }

      if (
        language === "javascript" &&
        isValidJavascriptExample(code)
      ) {
        return {
          language: "javascript" as const,
          code,
        }
      }

      return null
    })
    .filter(
      (block): block is ExtractedCodeBlock =>
        block !== null
    )
}

/**
 * Zone principale de conversation.
 */
export function ConversationChatArea() {
  const {
    selectedCourse,
    messages,
    addMessage,
  } = useEducare()

  const [input, setInput] = useState("")

  const [thinkingByCourse, setThinkingByCourse] = useState<
    Partial<Record<CourseId, boolean>>
  >({})

  const isThinking = selectedCourse
    ? Boolean(thinkingByCourse[selectedCourse])
    : false

  const inputRef = useRef<HTMLTextAreaElement | null>(null)

  const lastUserMessageRef =
    useRef<HTMLDivElement | null>(null)

  const displayedMessages = messages

  /**
   * Replace automatiquement le dernier message utilisateur
   * dans la zone visible.
   */
  useEffect(() => {
    lastUserMessageRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    })
  }, [messages])

  /**
   * Envoie un nouveau message au chatbot.
   */
  async function handleSend() {
    if (
      !input.trim() ||
      !selectedCourse ||
      isThinking
    ) {
      return
    }

    const courseAtSend = selectedCourse
    const userText = input.trim()

    const updatedMessages: Message[] = [
      ...messages,
      {
        role: "user",
        text: userText,
      },
    ]

    addMessage(
      {
        role: "user",
        text: userText,
      },
      courseAtSend
    )

    setInput("")

    setThinkingByCourse((previous) => ({
      ...previous,
      [courseAtSend]: true,
    }))

    try {
      const response = await getMockChatResponse(
        courseAtSend,
        userText,
        updatedMessages
      )

      addMessage(
        {
          role: "assistant",
          text: response,
        },
        courseAtSend
      )
    } catch (error) {
      console.error(
        "Erreur de conversation :",
        error
      )

      addMessage(
        {
          role: "assistant",
          text:
            "Une erreur est survenue pendant la génération de la réponse. " +
            "Réessaie dans quelques instants.",
        },
        courseAtSend
      )
    } finally {
      setThinkingByCourse((previous) => ({
        ...previous,
        [courseAtSend]: false,
      }))

      window.setTimeout(() => {
        inputRef.current?.focus()
      }, 100)
    }
  }

  /**
   * Aucun cours sélectionné.
   */
  if (!selectedCourse) {
    return (
      <section
        className="
          mx-auto
          w-full
          max-w-7xl
          px-3
          pt-4
          sm:px-5
          sm:pt-6
          lg:px-8
          lg:pt-8
        "
      >
        <div
          className="
            max-w-full
            rounded-2xl
            border
            border-blue-400/30
            bg-blue-500/10
            px-4
            py-4
            text-sm
            text-blue-200
            sm:px-6
            sm:py-5
          "
        >
          Choisis d’abord un cours, puis pose ta
          question au chatbot.
        </div>
      </section>
    )
  }

  const lastUserIndex = messages
    .map((message) => message.role)
    .lastIndexOf("user")

  return (
    <section
      className="
        mx-auto
        flex
        min-h-[calc(100vh-190px)]
        w-full
        min-w-0
        max-w-7xl
        flex-col
        overflow-x-hidden
        px-3
        pt-4
        sm:px-5
        sm:pt-6
        lg:px-8
        lg:pt-8
      "
    >
      {/* ============================= */}
      {/* Messages */}
      {/* ============================= */}

      <div className="min-w-0 flex-1 space-y-5 overflow-x-hidden pb-32">
        {displayedMessages.map(
          (message, index) => {
            const codeBlocks =
              message.role === "assistant"
                ? extractCodeBlocks(message.text)
                : []

            return (
              <div
                key={index}
                ref={
                  message.role === "user" &&
                  index === lastUserIndex
                    ? lastUserMessageRef
                    : null
                }
                className={
                  message.role === "user"
                    ? "flex w-full min-w-0 max-w-full items-start gap-2 scroll-mt-32 sm:gap-3"
                    : "flex w-full min-w-0 max-w-full items-start gap-2 sm:gap-3"
                }
              >
                {/* Avatar */}
                <Image
                  src={
                    message.role === "user"
                      ? "/user_avatar.png"
                      : "/educare_logo_02.png"
                  }
                  alt={
                    message.role === "user"
                      ? "Utilisateur"
                      : "EduCare"
                  }
                  width={40}
                  height={40}
                  className={
                    message.role === "user"
                      ? "h-8 w-8 shrink-0 rounded-xl bg-red-500 sm:h-10 sm:w-10"
                      : "h-8 w-8 shrink-0 rounded-full bg-white sm:h-10 sm:w-10"
                  }
                />

                {/* Contenu du message */}
                <div
                  className={
                    message.role === "user"
                      ? "min-w-0 max-w-full flex-1 overflow-hidden rounded-md bg-white/5 px-3 py-3 text-sm text-white sm:px-4"
                      : "min-w-0 max-w-full flex-1 overflow-hidden px-2 py-3 text-sm leading-relaxed text-white sm:px-4"
                  }
                >
                  {message.role ===
                  "assistant" ? (
                    <>
                      <div className="min-w-0 max-w-full overflow-hidden">
                        <MarkdownRenderer
                          content={message.text}
                        />
                      </div>

                      {codeBlocks.map(
                        (
                          block,
                          blockIndex
                        ) => (
                          <div
                            key={`${index}-${blockIndex}`}
                            className="min-w-0 max-w-full overflow-hidden"
                          >
                            <CodeEditor
                              code={block.code}
                              language={
                                block.language
                              }
                            />
                          </div>
                        )
                      )}
                    </>
                  ) : (
                    <span className="block max-w-full whitespace-pre-wrap break-words">
                      {message.text}
                    </span>
                  )}
                </div>
              </div>
            )
          }
        )}

        {/* ============================= */}
        {/* Bulle de réflexion EDUCARE */}
        {/* ============================= */}

        {isThinking && (
          <div
            className="
              w-full
              min-w-0
              max-w-full
              overflow-hidden
              rounded-2xl
              bg-white/10
              px-3
              py-3
              text-sm
              text-zinc-300
              sm:px-5
              sm:py-4
            "
          >
            <ThinkingBubble />
          </div>
        )}
      </div>

      {/* ============================= */}
      {/* Barre de saisie */}
      {/* ============================= */}

      <div
        className="
          fixed
          bottom-4
          left-1/2
          z-50
          w-[calc(100%-1.5rem)]
          max-w-7xl
          -translate-x-1/2
          sm:bottom-6
          sm:w-[calc(100%-2.5rem)]
          lg:bottom-8
          lg:w-[calc(100%-4rem)]
        "
      >
        <div
          className="
            min-w-0
            overflow-hidden
            rounded-2xl
            border
            border-violet-500/40
            bg-[#2b2c3a]
            px-3
            py-3
            shadow-2xl
            sm:rounded-3xl
            sm:px-5
            sm:py-4
          "
        >
          <div className="flex min-w-0 items-end gap-2 sm:gap-4">
            <textarea
              ref={inputRef}
              value={input}
              rows={2}
              disabled={isThinking}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              autoComplete="off"
              onChange={(event) =>
                setInput(event.target.value)
              }
              onKeyDown={(event) => {
                if (
                  event.key !== "Enter" ||
                  event.nativeEvent.isComposing
                ) {
                  return
                }

                // Maj + Entrée conserve le saut de ligne du textarea.
                if (event.shiftKey) return

                event.preventDefault()
                void handleSend()
              }}
              placeholder={`💬 Pose ta question sur « ${selectedCourse} »`}
              className="
                min-w-0
                flex-1
                resize-none
                whitespace-pre-wrap
                bg-transparent
                text-sm
                text-white
                outline-none
                placeholder:text-zinc-400
              "
            />

            {/* Micro */}
            <button
              type="button"
              className="shrink-0 text-xl text-white/90 sm:text-2xl"
              aria-label="Microphone"
            >
              🎙️
            </button>

            {/* Envoi */}
            <Button
              onClick={handleSend}
              disabled={isThinking}
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-full
                bg-violet-500
                p-0
                text-lg
                font-bold
                disabled:opacity-50
                sm:h-10
                sm:w-10
                sm:text-xl
              "
            >
              {isThinking ? "⋯" : "↑"}
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
