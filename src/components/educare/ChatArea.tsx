/**
 * Composant principal du chatbot EDUCARE.
 * Assure l’envoi des questions, l’affichage des conversations,
 * le rendu du contenu pédagogique et la collecte des rétroactions des apprenants.
 */

"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import ReactMarkdown from "react-markdown"
import { Button } from "@/components/ui/button"
import { useEducare } from "@/context/EducareContext"
import { getMockChatResponse } from "@/lib/mock-chat"
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter"
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism"

export function ChatArea({ compact = false }: { compact?: boolean }) {
  const [input, setInput] = useState("")
  const [isThinking, setIsThinking] = useState(false)
    const [hasStartedLearning, setHasStartedLearning] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const lastUserMessageRef = useRef<HTMLDivElement | null>(null)

  const { selectedCourse, messages, addMessage, rateMessage } = useEducare()

useEffect(() => {
  if (!lastUserMessageRef.current) return

  const y =
    lastUserMessageRef.current.getBoundingClientRect().top +
    window.pageYOffset -
    10

  window.scrollTo({
    top: y,
    behavior: "smooth",
  })
}, [messages])

  function copyMessage(text: string) {
    navigator.clipboard.writeText(text)
  }

  function handleSend() {
    if (!input.trim() || isThinking || !selectedCourse) return

    const userText = input.trim()

    addMessage({
      role: "user",
      text: userText,
    })

    setInput("")
    setIsThinking(true)

    getMockChatResponse(selectedCourse, userText, messages).then((response) => {
      addMessage({
        role: "assistant",
        text: response,
      })

      setIsThinking(false)

      setTimeout(() => {
        inputRef.current?.focus()
      }, 100)
    })
  }

  if (!selectedCourse) {
    return (
<section
  className={
    compact
      ? "flex h-full flex-col"
      : "flex h-full flex-col px-8 pt-4"
  }
>
        <div className="rounded-md bg-blue-500/20 px-5 py-4 text-blue-300">
          Choisis d’abord un cours, puis pose ta question au chatbot.
        </div>
      </section>
    )
  }

  return (
    <section
      className={
compact
  ? "flex flex-col"
  : "flex flex-col px-8 pt-4"
      }
    >
<div className="mt-2 space-y-6 pr-2">
        {messages
  .filter((_, index) => {
    return !(index === 0 && !hasStartedLearning)
  })
  .map((message, index) => (
          <div
            key={index}
            ref={message.role === "user" ? lastUserMessageRef : null}
            className={
              message.role === "user"
                ? "flex items-start gap-3 scroll-mt-32"
                : "flex items-start gap-3"
            }
          >
            <Image
              src={
                message.role === "user"
                  ? "/user_avatar.png"
                  : "/educare_logo_02.png"
              }
              alt={message.role === "user" ? "Utilisateur" : "EduCare"}
              width={40}
              height={40}
              className={
                message.role === "user"
                  ? "rounded-xl bg-red-500"
                  : "rounded-full bg-white"
              }
            />

            <div className="group relative w-full">
              <div
                className={
                  message.role === "user"
                    ? "w-full rounded-md bg-white/5 px-4 py-3 text-sm font-normal text-white"
                    : "w-full rounded-2xl bg-white/10 px-4 py-3 pr-32 text-sm font-normal text-white"
                }
              >
                <ReactMarkdown
                  components={{
                    h1: ({ children }) => (
                      <h1 className="mb-3 text-2xl font-bold text-violet-300">
                        {children}
                      </h1>
                    ),
                    h2: ({ children }) => (
                      <h2 className="mb-2 mt-4 text-xl font-semibold text-violet-200">
                        {children}
                      </h2>
                    ),
                    h3: ({ children }) => (
                      <h3 className="mb-2 mt-3 text-lg font-semibold">
                        {children}
                      </h3>
                    ),
                    p: ({ children }) => (
                      <p className="mb-2 leading-relaxed">{children}</p>
                    ),
                    code({ className, children, ...props }) {
                      const match = /language-(\w+)/.exec(className || "")
                      const isInline = !match

                      if (!isInline && match) {
                        return (
                          <SyntaxHighlighter
                            style={oneDark}
                            language={match[1]}
                            PreTag="div"
                          >
                            {String(children).replace(/\n$/, "")}
                          </SyntaxHighlighter>
                        )
                      }

                      return (
                        <code
                          className="rounded bg-black/30 px-1 py-0.5 font-mono"
                          {...props}
                        >
                          {children}
                        </code>
                      )
                    },
                    ul: ({ children }) => (
                      <ul className="ml-5 list-disc space-y-1">{children}</ul>
                    ),
                  }}
                >
                  {message.text}
                </ReactMarkdown>
              </div>

              {message.role === "assistant" && (
                <div className="absolute top-2 right-2 flex gap-2">
                  <button
                    onClick={() => copyMessage(message.text)}
                    className="rounded-md border border-white/10 bg-[#2b2c3a] px-2 py-1 text-xs text-zinc-300 hover:text-white"
                  >
                    📋 Copier
                  </button>

                  <button
                    onClick={() => rateMessage(index, "up")}
                    className={
                      message.rating === "up"
                        ? "rounded-md border border-green-400 bg-green-500/20 px-2 py-1 text-xs text-green-300"
                        : "rounded-md border border-white/10 bg-[#2b2c3a] px-2 py-1 text-xs text-zinc-300 hover:text-green-400"
                    }
                  >
                    👍
                  </button>

                  <button
                    onClick={() => rateMessage(index, "down")}
                    className={
                      message.rating === "down"
                        ? "rounded-md border border-red-400 bg-red-500/20 px-2 py-1 text-xs text-red-300"
                        : "rounded-md border border-white/10 bg-[#2b2c3a] px-2 py-1 text-xs text-zinc-300 hover:text-red-400"
                    }
                  >
                    👎
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {isThinking && (
          <div className="flex items-start gap-3">
            <Image
              src="/educare_logo_02.png"
              alt="EduCare"
              width={44}
              height={44}
              className="rounded-full bg-white"
            />

            <div className="flex h-11 items-center gap-2 rounded-2xl bg-white/10 px-4">
              <span className="thinking-dot h-2 w-2 rounded-full bg-zinc-300" />
              <span
                className="thinking-dot h-2 w-2 rounded-full bg-zinc-300"
                style={{ animationDelay: "0.15s" }}
              />
              <span
                className="thinking-dot h-2 w-2 rounded-full bg-zinc-300"
                style={{ animationDelay: "0.30s" }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="mt-[56vh] pb-6">
        <div className="rounded-3xl border border-violet-500/40 bg-[#2b2c3a] px-6 py-4 shadow-2xl backdrop-blur-md">
          <div className="flex items-center gap-4">
            <input
              ref={inputRef}
              disabled={isThinking}
              autoFocus
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleSend()
              }}
              className="flex-1 bg-transparent text-xs text-white outline-none placeholder:text-xs placeholder:text-zinc-400 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder={`💬 Pose ta question sur « ${selectedCourse} »`}
            />

            <button className="text-2xl text-white/90">🎙️</button>

            <Button
              onClick={handleSend}
              disabled={isThinking}
              className="flex h-9 w-9 rounded-full bg-violet-500 p-0 text-xl font-bold disabled:opacity-50"
            >
              {isThinking ? "⋯" : "↑"}
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}