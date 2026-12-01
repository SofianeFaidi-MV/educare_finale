/**
 * Assure le rendu et la mise en forme des contenus Markdown dans EDUCARE.
 * Transforme les réponses pédagogiques en contenu interactif incluant
 * titres, listes, liens et blocs de code avec coloration syntaxique.
 */

"use client"

import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import remarkBreaks from "remark-breaks"
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter"
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism"

export default function MarkdownRenderer({ content }: { content: string }) {
  return (
    <div className="min-w-0 max-w-full overflow-hidden text-sm text-white sm:text-base">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        components={{
          p({ children }) {
            return (
              <p className="mb-4 min-w-0 max-w-full leading-7 sm:mb-6 sm:leading-9">
                {children}
              </p>
            )
          },

          ul({ children }) {
            return (
              <ul className="mb-4 ml-5 list-disc leading-7 sm:mb-6 sm:ml-8 sm:leading-9">
                {children}
              </ul>
            )
          },

          ol({ children }) {
            return (
              <ol className="mb-4 ml-5 list-decimal leading-7 sm:mb-5 sm:ml-6 sm:leading-10">
                {children}
              </ol>
            )
          },

          li({ children }) {
            return <li className="mb-2 sm:mb-3">{children}</li>
          },

          a({ href, children }) {
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="break-words text-violet-300 underline hover:text-violet-200"
              >
                {children}
              </a>
            )
          },

          h1({ children }) {
            return (
              <h1 className="mb-4 mt-6 text-2xl font-bold sm:mb-6 sm:mt-8 sm:text-3xl">
                {children}
              </h1>
            )
          },

          h2({ children }) {
            return (
              <h2 className="mb-4 mt-6 text-xl font-bold sm:mb-5 sm:mt-8 sm:text-2xl">
                {children}
              </h2>
            )
          },

          h3({ children }) {
            return (
              <h3 className="mb-3 mt-5 text-lg font-semibold sm:mb-4 sm:mt-6 sm:text-xl">
                {children}
              </h3>
            )
          },

          code({ className, children }) {
            const match = /language-(\w+)/.exec(className || "")
            const codeText = String(children).replace(/\n$/, "")

            // Bloc de code
            if (match) {
              return (
                <div className="my-4 min-w-0 max-w-full overflow-x-auto sm:my-5">
                  <SyntaxHighlighter
                    style={oneDark}
                    language={match[1]}
                    PreTag="div"
                    wrapLines
                    wrapLongLines
                    showLineNumbers={false}
                    codeTagProps={{
                      style: {
                        background: "transparent",
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                        wordBreak: "break-word",
                      },
                    }}
                    customStyle={{
                      background: "#081229",
                      borderRadius: "18px",
                      maxWidth: "100%",
                      width: "100%",
                      whiteSpace: "pre-wrap",
                      overflowWrap: "anywhere",
                      wordBreak: "break-word",
                      padding: "16px",
                      fontSize: "14px",
                      lineHeight: "1.7",
                      margin: 0,
                    }}
                  >
                    {codeText}
                  </SyntaxHighlighter>
                </div>
              )
            }

            // Code inline / sortie attendue
            return (
              <code
                className="
                  max-w-full
                  whitespace-normal
                  break-words
                  rounded-lg
                  bg-[#0f172a]
                  px-2
                  py-1
                  font-mono
                  text-[0.8rem]
                  font-semibold
                  text-green-300
                  sm:rounded-xl
                  sm:px-3
                  sm:text-sm
                "
              >
                {children}
              </code>
            )
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}