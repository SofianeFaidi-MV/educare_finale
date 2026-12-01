/**
 * Composant d’expérimentation de code d’EDUCARE.
 * Permet l’édition, l’exécution et la visualisation des résultats afin de
 * favoriser l’apprentissage pratique de la programmation.
 */

"use client"

import { memo, useEffect, useMemo, useState } from "react"
import CodeMirror from "@uiw/react-codemirror"
import { java } from "@codemirror/lang-java"
import { python } from "@codemirror/lang-python"
import { html } from "@codemirror/lang-html"
import { css } from "@codemirror/lang-css"
import { javascript } from "@codemirror/lang-javascript"
import { Button } from "@/components/ui/button"
import { EditorView } from "@codemirror/view"

type SupportedLanguage =
  | "java"
  | "python"
  | "html"
  | "css"
  | "javascript"

type CodeEditorProps = {
  code: string
  language?: SupportedLanguage
}

/*
 * Évite que chaque éditeur présent sur la page tente de réveiller
 * le backend séparément.
 */
let backendWarmupStarted = false

export const CodeEditor = memo(function CodeEditor({
  code,
  language = "java",
}: CodeEditorProps) {
  const [editedCode, setEditedCode] = useState(code)
  const [output, setOutput] = useState("")
  const [htmlPreview, setHtmlPreview] = useState("")
  const [stdin, setStdin] = useState("")
  const [isRunning, setIsRunning] = useState(false)

  /*
   * Réveille le backend Render dès l’affichage du premier éditeur.
   * Cela réduit l’attente au moment où l’étudiant clique sur Exécuter.
   */
  useEffect(() => {
    if (backendWarmupStarted) return

    const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "")

    if (!apiUrl) return

    backendWarmupStarted = true

    void fetch(`${apiUrl}/`, {
      method: "GET",
      cache: "no-store",
    }).catch(() => {
      /*
       * Une erreur CORS peut empêcher le navigateur de lire la réponse,
       * mais la requête aura tout de même réveillé le backend.
       */
    })
  }, [])

  /*
   * Réinitialise l’éditeur lorsqu’un nouvel exemple ou un nouveau
   * langage est affiché.
   */
  useEffect(() => {
    setEditedCode(code)
    setOutput("")
    setHtmlPreview("")
    setStdin("")
  }, [code, language])

  const languageExtension = useMemo(() => {
    if (language === "java") return java()
    if (language === "python") return python()
    if (language === "html") return html()
    if (language === "css") return css()
    if (language === "javascript") return javascript()

    return java()
  }, [language])

  const extensions = useMemo(
    () => [languageExtension, EditorView.lineWrapping],
    [languageExtension]
  )

  async function handleRun() {
    const lang = language.toLowerCase() as SupportedLanguage

    setOutput("")
    setHtmlPreview("")
    setIsRunning(true)

    try {
      if (lang === "html") {
        setHtmlPreview(editedCode)
        return
      }

      if (lang === "css") {
        setHtmlPreview(`
<html>
  <head>
    <style>${editedCode}</style>
  </head>
  <body>
    <h1>Exemple de titre</h1>
    <p>
      Ceci est un paragraphe de test pour visualiser le CSS.
    </p>
    <button>Bouton exemple</button>
  </body>
</html>
        `)

        return
      }

      if (lang === "javascript") {
        const logs: string[] = []
        const originalLog = console.log

        try {
          console.log = (...args) => {
            logs.push(args.join(" "))
            originalLog(...args)
          }

          new Function(editedCode)()

          setOutput(
            logs.length
              ? logs.join("\n")
              : "Code exécuté sans affichage."
          )
        } catch (error) {
          setOutput(`Erreur JavaScript : ${String(error)}`)
        } finally {
          console.log = originalLog
        }

        return
      }

      if (lang === "java" || lang === "python") {
        setOutput(
          lang === "java"
            ? "⏳ Compilation et exécution Java en cours..."
            : "⏳ Exécution Python en cours..."
        )

        const response = await fetch("/api/code/run", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code: editedCode,
            language: lang,
            stdin,
          }),
        })

        let data: {
          output?: string
          stdout?: string
          result?: string
          error?: string
        }

        try {
          data = await response.json()
        } catch {
          throw new Error(
            `Réponse invalide du serveur (${response.status}).`
          )
        }

        if (!response.ok) {
          throw new Error(
            data.output ||
              data.error ||
              `Erreur du backend (${response.status}).`
          )
        }

        setOutput(
          data.output ||
            data.stdout ||
            data.result ||
            data.error ||
            "Code exécuté sans affichage."
        )

        return
      }

      setOutput("Langage non pris en charge.")
    } catch (error) {
      setOutput(
        `Impossible de contacter le backend : ${String(error)}`
      )
    } finally {
      setIsRunning(false)
    }
  }

  const needsInput =
    language === "java" &&
    (editedCode.includes("Scanner") ||
      editedCode.includes("nextLine") ||
      editedCode.includes("nextInt") ||
      editedCode.includes("nextDouble"))

  return (
    <div className="mt-6 space-y-4">
      <h3 className="text-lg font-bold text-white">
        Tester et modifier le code
      </h3>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827]">
        <CodeMirror
          value={editedCode}
          height="260px"
          extensions={extensions}
          theme="dark"
          onChange={(value) => setEditedCode(value)}
        />
      </div>

      {needsInput && (
        <textarea
          value={stdin}
          onChange={(event) => setStdin(event.target.value)}
          placeholder="Entrées utilisateur pour Scanner. Exemple : Sofiane ou 18"
          className="min-h-20 w-full rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-400"
        />
      )}

      <Button
        onClick={handleRun}
        disabled={isRunning}
        className="rounded-xl bg-[#111827] px-5 py-2 text-white hover:bg-[#1f2937] disabled:cursor-wait disabled:opacity-50"
      >
        {isRunning ? "⏳ Exécution..." : "▶ Exécuter"}
      </Button>

      {output && (
        <pre className="whitespace-pre-wrap rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white">
          {output}
        </pre>
      )}

      {htmlPreview && (
        <div className="overflow-hidden rounded-xl border border-white/10 bg-white">
          <iframe
            title="Aperçu du code"
            srcDoc={htmlPreview}
            className="h-80 w-full bg-white"
            sandbox="allow-scripts"
          />
        </div>
      )}
    </div>
  )
})   
