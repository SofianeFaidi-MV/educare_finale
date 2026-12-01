/**
 * Gère le parcours d’apprentissage interactif d’EDUCARE.
 * Orchestre l’enseignement des concepts, les exercices, la correction des réponses,
 * les explications complémentaires et la progression de l’apprenant.
 */

"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  gradeLearning,
  startLearning,
  getMoreExplanation,
} from "@/lib/learning-api"

import { learningPaths, type CourseId } from "@/lib/learning-paths"
import { useEducare } from "@/context/EducareContext"
import type {
  ConceptLearningState,
  LearningAnswerRecord,
  TeachingElement,
} from "@/context/EducareContext"
import MarkdownRenderer from "@/components/educare/MarkdownRenderer"
import { TypingText } from "@/components/educare/TypingText"
import { CodeEditor } from "@/components/educare/CodeEditor"
import { ThinkingBubble } from "@/components/educare/ThinkingBubble"
import { EducareSectionIcon } from "@/components/educare/EducareSectionIcon"
import { Lightbulb, Sparkles, X } from "lucide-react"

export function LearningPathPanel() {
  const {
    selectedCourse,
    progressByCourse,
    advanceStep,
    learningStateByCourse,
    updateConceptLearningState,
  } = useEducare()

  const [teaching, setTeaching] = useState("")
  const [exercise, setExercise] = useState("")
  const [answer, setAnswer] = useState("")
  const [feedback, setFeedback] = useState("")
  const [showHintBubble, setShowHintBubble] = useState(false)
  const [hasStartedLearning, setHasStartedLearning] = useState(false)
  const [questions, setQuestions] = useState<any[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [currentItem, setCurrentItem] = useState<any>(null)
  const [showMore, setShowMore] = useState(false)
  const [currentConcept, setCurrentConcept] = useState("")
  const [moreExplanation, setMoreExplanation] = useState("")
  const [moreLoading, setMoreLoading] = useState(false)
  // const [loading, setLoading] = useState(false)
  const [loadingTarget, setLoadingTarget] = useState<{
  course: CourseId
  concept: string
} | null>(null)

const isCurrentViewLoading =
  loadingTarget?.course === selectedCourse &&
  loadingTarget?.concept === currentConcept
  const [completed, setCompleted] = useState(false)
  const [answerHistory, setAnswerHistory] = useState<LearningAnswerRecord[]>([])
  const [teachingElements, setTeachingElements] = useState<TeachingElement[]>([])
  const [currentElementIndex, setCurrentElementIndex] = useState(0)
  const [elementExplanations, setElementExplanations] = useState<Record<string, string[]>>({})

  useEffect(() => {
    if (!selectedCourse) return

    const savedState = learningStateByCourse[selectedCourse]

    setTeaching(savedState?.teaching ?? "")
    setExercise(savedState?.exercise ?? "")
    setAnswer(savedState?.answer ?? "")
    setFeedback(savedState?.feedback ?? "")
    setQuestions(savedState?.questions ?? [])
    setCurrentQuestionIndex(savedState?.currentQuestionIndex ?? 0)
    setCurrentItem(savedState?.currentItem ?? null)
    setHasStartedLearning(savedState?.hasStartedLearning ?? false)
    setShowMore(savedState?.showMore ?? false)
    setMoreExplanation(savedState?.moreExplanation ?? "")
    setCurrentConcept(savedState?.currentConcept ?? "")
    setCompleted(savedState?.completed ?? false)
    setAnswerHistory(savedState?.answerHistory ?? [])
    setTeachingElements(savedState?.teachingElements ?? [])
    setCurrentElementIndex(savedState?.currentElementIndex ?? 0)
    setElementExplanations(savedState?.elementExplanations ?? {})
    setMoreLoading(false)
  }, [selectedCourse, learningStateByCourse])

  if (!selectedCourse) return null

  const concepts = learningPaths[selectedCourse as CourseId]
  const currentStepIndex =
    progressByCourse[selectedCourse]?.currentStep ?? 0
  const hasCompletedCourse = currentStepIndex >= concepts.length
  const nextConcept = hasCompletedCourse ? null : concepts[currentStepIndex]
  const activeConceptState = currentConcept
    ? learningStateByCourse[selectedCourse as CourseId]?.conceptStates?.[currentConcept]
    : undefined
  const editorConfig =
    activeConceptState?.editorExample ??
    getDefaultCodeForCourse(selectedCourse as CourseId)

  function applyConceptState(state: ConceptLearningState) {
    setTeaching(state.teaching)
    setExercise(state.exercise)
    setAnswer(state.answer)
    setFeedback(state.feedback)
    setShowHintBubble(false)
    setQuestions(state.questions)
    setCurrentQuestionIndex(state.currentQuestionIndex)
    setCurrentItem(state.currentItem)
    setHasStartedLearning(state.hasStartedLearning)
    setShowMore(state.showMore)
    setMoreExplanation(state.moreExplanation)
    setCurrentConcept(state.currentConcept)
    setCompleted(state.completed ?? false)
    setAnswerHistory(state.answerHistory ?? [])
    setTeachingElements(state.teachingElements ?? [])
    setCurrentElementIndex(state.currentElementIndex ?? 0)
    setElementExplanations(state.elementExplanations ?? {})
    setMoreLoading(false)
    setLoadingTarget(null)
  }

  function buildQuestionMarkdown(item: any, index: number, total: number) {
    if (!item) return ""

    if (item.type === "mcq") {
      return `## Question ${index + 1}/${total} — Choix multiple

${item.question}`
    }

    if (item.type === "true_false") {
      return `## Question ${index + 1}/${total} — Vrai ou Faux

${item.question}`
    }

    if (item.type === "code_gap") {
      return `## Question ${index + 1}/${total} — Compléter le code

${item.question}

Écris seulement la partie manquante.`
    }

    return `## Question ${index + 1}/${total}

${item.question}`
  }

  async function handleStartConcept(concept: string) {
    const savedConceptState =
      learningStateByCourse[selectedCourse as CourseId]?.conceptStates?.[concept]

    if (savedConceptState) {
      const savedQuestions = savedConceptState.questions ?? []
      const savedAnswers = savedConceptState.answerHistory ?? []
      const isReallyCompleted =
        savedQuestions.length > 0 && savedAnswers.length >= savedQuestions.length
      const defaultExample = getDefaultCodeForCourse(selectedCourse as CourseId)
      const needsConceptExample =
        !savedConceptState.editorExample ||
        savedConceptState.editorExample.code === defaultExample.code
      const normalizedState: ConceptLearningState = {
        ...savedConceptState,
        completed: isReallyCompleted,
        editorExample: needsConceptExample
          ? generateRandomExample(selectedCourse as CourseId, concept)
          : savedConceptState.editorExample,
      }

      if (savedConceptState.currentItem || savedQuestions.length > 0) {
        applyConceptState(normalizedState)
        updateConceptLearningState(
          selectedCourse as CourseId,
          concept,
          normalizedState
        )
        return
      }
    }

    const randomExample = generateRandomExample(
      selectedCourse as CourseId,
      concept
    )

    setCurrentConcept(concept)
    setHasStartedLearning(true)
    setLoadingTarget({
      course: selectedCourse as CourseId,
      concept,
    })
    setTeaching("")
    setExercise("")
    setAnswer("")
    setFeedback("")
    setShowHintBubble(false)
    setCurrentItem(null)
    setQuestions([])
    setCurrentQuestionIndex(0)
    setShowMore(false)
    setMoreExplanation("")
    setMoreLoading(false)
    setCompleted(false)
    setAnswerHistory([])
    setTeachingElements([])
    setCurrentElementIndex(0)
    setElementExplanations({})

    updateConceptLearningState(selectedCourse as CourseId, concept, {
      teaching: "",
      exercise: "",
      answer: "",
      feedback: "",
      questions: [],
      currentQuestionIndex: 0,
      currentItem: null,
      hasStartedLearning: true,
      currentConcept: concept,
      showMore: false,
      moreExplanation: "",
      editorExample: randomExample,
      completed: false,
      answerHistory: [],
      teachingElements: [],
      currentElementIndex: 0,
      elementExplanations: {},
    })

    try {
      const data = await startLearning(selectedCourse as CourseId, concept)

      const allQuestions = data.sequence?.questions ?? []
      const firstItem = data.currentItem ?? allQuestions[0] ?? null
      const nextExercise =
        data.question ?? buildQuestionMarkdown(firstItem, 0, allQuestions.length)
      const nextTeaching = data.teaching ?? ""
      const nextTeachingElements = Array.isArray(data.teaching_elements)
        ? data.teaching_elements
        : []

      setTeaching(nextTeaching)
      setQuestions(allQuestions)
      setCurrentQuestionIndex(0)
      setCurrentItem(firstItem)
      setExercise(nextExercise)
      setTeachingElements(nextTeachingElements)

      updateConceptLearningState(selectedCourse as CourseId, concept, {
        teaching: nextTeaching,
        questions: allQuestions,
        currentQuestionIndex: 0,
        currentItem: firstItem,
        exercise: nextExercise,
        teachingElements: nextTeachingElements,
        currentElementIndex: 0,
        elementExplanations: {},
      })

    } catch {
      const errorMessage = "Impossible de charger ce concept pour le moment."
      setTeaching(errorMessage)
      updateConceptLearningState(selectedCourse as CourseId, concept, {
        teaching: errorMessage,
      })
    } finally {
      setLoadingTarget((current) => {
        if (
          current?.course === selectedCourse &&
          current?.concept === concept
        ) {
          return null
        }

        return current
      })
    }
  }

  async function loadElementExplanation(
    elementIndex: number,
    requestAnother = false
  ) {
    if (!selectedCourse || !currentConcept) return

    const element = teachingElements[elementIndex]
    if (!element) return

    const existingExplanations = elementExplanations[element.key] ?? []

    setCurrentElementIndex(elementIndex)
    setShowMore(true)

    if (!requestAnother && existingExplanations.length > 0) {
      setMoreExplanation(existingExplanations.at(-1) ?? "")
      updateConceptLearningState(selectedCourse as CourseId, currentConcept, {
        currentElementIndex: elementIndex,
        showMore: true,
        moreExplanation: existingExplanations.at(-1) ?? "",
      })
      return
    }

    setMoreLoading(true)

    try {
      const detailLevel = existingExplanations.length + 1
      const data = await getMoreExplanation(
        selectedCourse as CourseId,
        currentConcept,
        element.key,
        detailLevel
      )

      const explanation =
        data.explanation ?? "Aucune explication supplémentaire disponible."
      const updatedExplanations = {
        ...elementExplanations,
        [element.key]: [...existingExplanations, explanation],
      }

      setMoreExplanation(explanation)
      setElementExplanations(updatedExplanations)
      updateConceptLearningState(selectedCourse as CourseId, currentConcept, {
        moreExplanation: explanation,
        showMore: true,
        currentElementIndex: elementIndex,
        elementExplanations: updatedExplanations,
      })

    } catch {
      const explanation = "Impossible de charger une nouvelle explication."
      setMoreExplanation(explanation)
      updateConceptLearningState(selectedCourse as CourseId, currentConcept, {
        moreExplanation: explanation,
        showMore: true,
      })
    } finally {
      setMoreLoading(false)
    }
  }

  async function handleGrade() {
    if (!currentItem || !answer.trim()) return

    try {
      const data = await gradeLearning(currentItem, answer)

      const result = data.result ?? data
      const verdict = result.verdict

      const rawFeedback =
        typeof result.feedback === "string" && result.feedback.trim()
          ? result.feedback.trim()
          : typeof data.feedback === "string" && data.feedback.trim()
            ? data.feedback.trim()
            : ""

      const correctionFeedback =
        rawFeedback ||
        (verdict === "correct"
          ? "✅ Bonne réponse."
          : "❌ Ce n’est pas encore ça. Réessaie en relisant l’exemple et l’indice.")

      setFeedback(correctionFeedback)
      setShowHintBubble(verdict !== "correct")
      updateConceptLearningState(selectedCourse as CourseId, currentConcept, {
        feedback: correctionFeedback,
        answer,
      })

      if (verdict !== "correct") return

      const updatedAnswerHistory = [
        ...answerHistory.filter(
          (entry) => entry.questionIndex !== currentQuestionIndex
        ),
        {
          questionIndex: currentQuestionIndex,
          answer: answer.trim(),
          feedback: correctionFeedback,
        },
      ].sort((left, right) => left.questionIndex - right.questionIndex)

      setAnswerHistory(updatedAnswerHistory)
      updateConceptLearningState(selectedCourse as CourseId, currentConcept, {
        answerHistory: updatedAnswerHistory,
      })

      const nextIndex = currentQuestionIndex + 1

      setTimeout(() => {
        if (nextIndex < questions.length) {
          const nextItem = questions[nextIndex]
          const nextExercise = buildQuestionMarkdown(
            nextItem,
            nextIndex,
            questions.length
          )

          setCurrentQuestionIndex(nextIndex)
          setCurrentItem(nextItem)
          setExercise(nextExercise)
          setAnswer("")
          setFeedback("")
          setShowHintBubble(false)

          updateConceptLearningState(selectedCourse as CourseId, currentConcept, {
            currentQuestionIndex: nextIndex,
            currentItem: nextItem,
            exercise: nextExercise,
            answer: "",
            feedback: "",
          })
        } else {
          const followingConcept = concepts[currentStepIndex + 1]
          advanceStep()

          const successMessage = followingConcept
            ? "## 🎉 Concept maîtrisé\n\n" +
              "Bravo, tu as terminé ce concept avec succès.\n\n" +
              `Pour continuer ton apprentissage, clique maintenant sur le concept **« ${followingConcept.label} »** dans la liste ci-dessus.`
            : "## 🎉 Parcours terminé\n\n" +
              `Bravo, tu as terminé tous les concepts du cours **${selectedCourse}**. ` +
              "Tu peux maintenant revoir ce parcours ou explorer un autre cours."

          setExercise(successMessage)
          setAnswer("")
          setFeedback("")
          setShowHintBubble(false)
          setCurrentItem(null)
          setCompleted(true)

          updateConceptLearningState(selectedCourse as CourseId, currentConcept, {
            exercise: successMessage,
            answer: "",
            feedback: "",
            currentItem: null,
            completed: true,
            answerHistory: updatedAnswerHistory,
          })
        }
      }, 1200)
    } catch {
      setFeedback("Impossible de corriger la réponse pour le moment.")
      updateConceptLearningState(selectedCourse as CourseId, currentConcept, {
        feedback: "Impossible de corriger la réponse pour le moment.",
      })
    }
  }

  const currentHint = String(currentItem?.hint ?? "").trim()
  const normalizedFeedback = feedback.toLocaleLowerCase("fr")
  const feedbackAlreadyContainsHint =
    /(^|\n)\s*indice\s*:/i.test(feedback) ||
    (currentHint.length > 0 &&
      normalizedFeedback.includes(currentHint.toLocaleLowerCase("fr")))

  return (
    <div className="mx-auto w-full max-w-[96rem] space-y-3 px-1">
      <div className="flex flex-wrap gap-3">
        {concepts.map((concept, index) => {
          const isDone = index < currentStepIndex
          const isCurrent = currentConcept
            ? currentConcept === concept.key
            : index === currentStepIndex
          const isLocked = index > currentStepIndex

          return (
            <button
              key={concept.key}
              type="button"
              disabled={isLocked}
              aria-current={isCurrent ? "step" : undefined}
              title={
                isLocked
                  ? `Terminez d’abord l’étape ${currentStepIndex + 1}.`
                  : `Étape ${index + 1} : ${concept.label}`
              }
              onClick={() => {
                if (!isLocked) handleStartConcept(concept.key)
              }}
              className={
                isCurrent
                  ? "flex items-center gap-2 rounded-full border border-violet-400 bg-violet-500/25 px-4 py-2 text-sm font-medium text-white"
                  : isDone
                    ? "flex items-center gap-2 rounded-full border border-green-400/40 bg-green-500/20 px-4 py-2 text-sm font-medium text-white"
                    : "flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-zinc-300"
              }
            >
              <span>{isDone ? "✅" : isCurrent ? "▶️" : "🔒"}</span>
              <span>
                {index + 1}. {concept.label}
              </span>
            </button>
          )
        })}
      </div>

      {isCurrentViewLoading && (
        <div className="rounded-2xl bg-white/10 px-5 py-4 text-sm text-zinc-300">
          <ThinkingBubble />
        </div>
      )}

      {!hasStartedLearning && (
        <div className="mt-1 rounded-2xl bg-white/10 px-6 py-4 text-white">
          <TypingText
            text={
              hasCompletedCourse
                ? "Bravo 🎉 Tu as terminé tous les concepts de ce cours."
                : `Salut 👋 Je suis EduCare, ton coach d’apprentissage. Pour commencer, clique sur le concept « ${nextConcept?.label} » marqué par ▶️ dans la liste ci-dessus.`
            }
          />
        </div>
      )}

      {teaching && (
        <div className="w-full rounded-2xl bg-white/10 px-6 py-5 text-white">
          <MarkdownRenderer content={teaching} />

          <div className="mt-4">
            <button
              onClick={async () => {
                if (!showMore) {
                  await loadElementExplanation(currentElementIndex)
                } else {
                  setShowMore(false)
                  updateConceptLearningState(selectedCourse as CourseId, currentConcept, {
                    showMore: false,
                  })
                }
              }}
              className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-500"
              disabled={teachingElements.length === 0}
            >
              {showMore ? "➖ Réduire" : "📚 Approfondir les éléments"}
            </button>
          </div>

          {showMore && teachingElements.length > 0 && (
            <div className="mt-4 w-full rounded-2xl border border-white/10 bg-white/5 px-6 py-5">
              <div className="mb-6">
                <p className="text-sm font-medium uppercase tracking-wide text-violet-300">
                  Élément {currentElementIndex + 1}/{teachingElements.length}
                </p>
                <h3 className="mt-1 text-xl font-bold text-white">
                  {teachingElements[currentElementIndex]?.title}
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {teachingElements.map((element, index) => {
                    const wasOpened = (elementExplanations[element.key]?.length ?? 0) > 0
                    const isCurrent = index === currentElementIndex
                    const isAvailable = index <= currentElementIndex || wasOpened

                    return (
                      <button
                        key={element.key}
                        type="button"
                        disabled={!isAvailable || moreLoading}
                        onClick={() => loadElementExplanation(index)}
                        className={
                          isCurrent
                            ? "rounded-full border border-violet-400 bg-violet-500/30 px-3 py-1.5 text-xs font-semibold text-white"
                            : "rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-zinc-300 disabled:opacity-40"
                        }
                      >
                        {wasOpened ? "✓ " : ""}{index + 1}. {element.title}
                      </button>
                    )
                  })}
                </div>
              </div>

              {moreLoading ? (
                <div className="flex items-center gap-3 rounded-2xl bg-white/10 px-6 py-5 text-sm text-zinc-300">
                  <div className="h-3 w-3 animate-pulse rounded-full bg-violet-400" />
                  <ThinkingBubble />
                </div>
              ) : (
                <MarkdownRenderer content={moreExplanation} />
              )}

              <div className="mt-6 flex flex-wrap gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  disabled={moreLoading}
                  onClick={() => loadElementExplanation(currentElementIndex, true)}
                  className="rounded-xl border border-violet-400/50 bg-violet-500/10 px-4 py-2 text-sm font-semibold text-violet-100 hover:bg-violet-500/20 disabled:opacity-50"
                >
                  🔄 Autre explication et autre exemple
                </button>

                <button
                  type="button"
                  disabled={moreLoading || currentElementIndex >= teachingElements.length - 1}
                  onClick={() => loadElementExplanation(currentElementIndex + 1)}
                  className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-40"
                >
                  Élément suivant →
                </button>
              </div>
            </div>
          )}

          <h3 className="mt-8 text-2xl font-bold text-white">
            Tester et modifier le code
          </h3>

          <CodeEditor
            code={editorConfig.code}
            language={editorConfig.language}
          />
        </div>
      )}

      {exercise && currentItem && (
        <div className="flex items-center gap-4 pt-4">
          <EducareSectionIcon variant="knowledge" className="size-14" />
          <div>
            <h2 className="text-3xl font-bold text-white">Tester vos connaissances</h2>
            <p className="mt-2 text-sm text-zinc-300">
              Répondez aux trois questions pour vérifier votre compréhension du concept.
            </p>
          </div>
        </div>
      )}

      {exercise && (
        <div className="rounded-2xl border border-violet-500/30 bg-violet-500/10 px-6 py-5 text-white">
          <MarkdownRenderer content={exercise} />
          {hasCompletedCourse ? (
            <div className="mt-5 border-t border-violet-300/20 pt-5">
              <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4">
                <p className="font-bold text-emerald-200">
                  ✓ Parcours terminé
                </p>
                <p className="mt-2 text-sm text-zinc-200">
                  Vous pouvez revoir les concepts de ce cours ou sélectionner un autre cours dans la liste.
                </p>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {currentItem?.type === "code_gap" && currentItem.starter_code && (
        <pre className="max-w-full whitespace-pre-wrap break-words rounded-2xl bg-[#111827] px-4 py-4 text-sm text-white sm:px-6 sm:py-5">
          <code>{currentItem.starter_code}</code>
        </pre>
      )}

      {exercise && currentItem && (
        <div className="space-y-3">
          {currentItem.type === "mcq" ? (
            <div className="grid gap-3">
              {currentItem.choices?.map((choice: string) => (
                <button
                  key={choice}
                  onClick={() => setAnswer(choice)}
                  className={
                    answer === choice
                      ? "rounded-xl border border-violet-400 bg-violet-600 px-4 py-3 text-left text-sm font-medium text-white"
                      : "rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-left text-sm text-white hover:bg-white/20"
                  }
                >
                  {choice}
                </button>
              ))}
            </div>
          ) : currentItem.type === "true_false" ? (
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setAnswer("vrai")}
                className={
                  answer === "vrai"
                    ? "rounded-xl border border-green-400 bg-green-600 px-4 py-3 font-medium text-white"
                    : "rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-white hover:bg-white/20"
                }
              >
                ✅ Vrai
              </button>

              <button
                onClick={() => setAnswer("faux")}
                className={
                  answer === "faux"
                    ? "rounded-xl border border-red-400 bg-red-600 px-4 py-3 font-medium text-white"
                    : "rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-white hover:bg-white/20"
                }
              >
                ❌ Faux
              </button>
            </div>
          ) : (
          <input
            type="text"
            inputMode="text"
            value={answer}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            autoComplete="off"
            enterKeyHint="done"
            onChange={(event) => setAnswer(event.target.value)}
            className="
              w-full rounded-xl
              border border-white/10
              bg-white/10 px-4 py-3
              text-sm text-white
              outline-none
              placeholder:text-zinc-400
              focus:border-violet-400/60
            "
            placeholder="Écris ta réponse ici..."
          />
          )}

          <button
            onClick={handleGrade}
            disabled={!answer.trim()}
            className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50"
          >
            Corriger
          </button>

          {showHintBubble && feedback && (
            <aside
              className="fixed inset-x-4 bottom-5 z-50 rounded-3xl border border-amber-300/50 bg-[#302b1f]/95 px-5 py-5 text-sm text-amber-50 shadow-2xl shadow-black/50 backdrop-blur-md sm:inset-x-auto sm:bottom-8 sm:right-8 sm:w-[24rem]"
              role="status"
              aria-live="polite"
            >
              <span
                className="absolute -bottom-2 right-10 size-4 rotate-45 border-b border-r border-amber-300/50 bg-[#302b1f]"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => setShowHintBubble(false)}
                className="absolute right-3 top-3 rounded-full p-1.5 text-amber-100/70 transition hover:bg-white/10 hover:text-white"
                aria-label="Fermer l’indice"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
              <div className="flex gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-300/20 text-amber-200">
                  <Lightbulb className="size-5" aria-hidden="true" />
                </span>
                <div className="pr-6">
                  <p className="flex items-center gap-2 font-semibold text-amber-100">
                    <Sparkles className="size-4" aria-hidden="true" />
                    Essaie encore
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-amber-50/90">{feedback}</p>
                  {currentHint && !feedbackAlreadyContainsHint ? (
                    <p className="mt-3 border-t border-amber-200/20 pt-3">
                      <strong>Indice :</strong> {currentHint}
                    </p>
                  ) : null}
                </div>
              </div>
            </aside>
          )}

          {!showHintBubble && feedback && (
            <div className="whitespace-pre-wrap rounded-xl bg-white/10 px-4 py-3 text-sm text-white">
              {feedback}
            </div>
          )}
        </div>
      )}

      {completed && questions.length > 0 && (
        <section className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-6 py-5 text-white">
          <h3 className="text-xl font-bold text-emerald-200">
            Révision du concept
          </h3>
          <p className="mt-2 text-sm text-zinc-300">
            Ce concept est terminé. Les questions et tes réponses sont affichées en lecture seule; cette consultation ne modifie ni ton score ni ta progression.
          </p>
          <div className="mt-5 space-y-4">
            {questions.map((question, index) => {
              const savedAnswer = answerHistory.find(
                (entry) => entry.questionIndex === index
              )

              return (
                <article
                  key={String(question.id ?? index)}
                  className="rounded-xl border border-white/10 bg-black/20 p-4"
                >
                  <p className="font-semibold">
                    {index + 1}. {String(question.question ?? "Question")}
                  </p>
                  {question.starter_code ? (
                    <pre className="mt-3 max-w-full whitespace-pre-wrap break-words rounded-lg bg-[#111827] p-3 text-sm">
                      <code>{question.starter_code}</code>
                    </pre>
                  ) : null}
                  <p className="mt-3 text-sm text-emerald-100">
                    Ta réponse : {savedAnswer?.answer ?? "Réponse non disponible"}
                  </p>
                  {savedAnswer?.feedback ? (
                    <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-300">
                      {savedAnswer.feedback}
                    </p>
                  ) : null}
                </article>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}

function randomItem<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function generateRandomExample(course: CourseId, concept: string) {
  if (course === "420-111") {
    if (concept === "variables") {
      const names = ["Alice", "Karim", "Sofia", "Lina", "Noah"]
      const cities = ["Montreal", "Quebec", "Laval", "Gatineau"]
      const name = randomItem(names)
      const city = randomItem(cities)
      const age = randomInt(18, 30)

      return {
        language: "java" as const,
        code: `public class Main {
  public static void main(String[] args) {
    String nom = "${name}";
    int age = ${age};
    String ville = "${city}";

    System.out.println("Nom : " + nom);
    System.out.println("Age : " + age);
    System.out.println("Ville : " + ville);
  }
}`,
      }
    }

    if (concept === "affichage") {
      const messages = [
        "Bonjour tout le monde !",
        "Bienvenue dans EduCare !",
        "Java est amusant a apprendre.",
      ]
      const message = randomItem(messages)

      return {
        language: "java" as const,
        code: `public class Main {
  public static void main(String[] args) {
    System.out.println("${message}");
  }
}`,
      }
    }

    if (concept === "conditions") {
      const score = randomInt(40, 100)

      return {
        language: "java" as const,
        code: `public class Main {
  public static void main(String[] args) {
    int score = ${score};

    if (score >= 60) {
      System.out.println("Reussi");
    } else {
      System.out.println("Echec");
    }
  }
}`,
      }
    }

    if (concept === "comparaison") {
      const a = randomInt(1, 20)
      const b = randomInt(1, 20)

      return {
        language: "java" as const,
        code: `public class Main {
  public static void main(String[] args) {
    int a = ${a};
    int b = ${b};

    System.out.println(a > b);
    System.out.println(a == b);
  }
}`,
      }
    }

    if (concept === "boucles") {
      const max = randomInt(3, 6)

      return {
        language: "java" as const,
        code: `public class Main {
  public static void main(String[] args) {
    for (int i = 1; i <= ${max}; i++) {
      System.out.println("Tour : " + i);
    }
  }
}`,
      }
    }

    if (concept === "fonctions") {
      const names = ["Alice", "Karim", "Sofia"]
      const name = randomItem(names)

      return {
        language: "java" as const,
        code: `public class Main {
  public static void main(String[] args) {
    saluer("${name}");
  }

  public static void saluer(String nom) {
    System.out.println("Bonjour " + nom);
  }
}`,
      }
    }

    if (concept === "algorithmes") {
      const a = randomInt(1, 20)
      const b = randomInt(1, 20)

      return {
        language: "java" as const,
        code: `public class Main {
  public static void main(String[] args) {
    int a = ${a};
    int b = ${b};
    int plusGrand;

    if (a > b) {
      plusGrand = a;
    } else {
      plusGrand = b;
    }

    System.out.println("Le plus grand est : " + plusGrand);
  }
}`,
      }
    }
  }

  if (course === "420-210") {
    if (concept === "classes_objets") {
      return {
        language: "java" as const,
        code: `public class Main {
  static class Livre {
    String titre;
  }

  public static void main(String[] args) {
    Livre livre = new Livre();
    livre.titre = "Le Petit Prince";

    System.out.println("Livre : " + livre.titre);
  }
}`,
      }
    }

    if (concept === "attributs_methodes") {
      return {
        language: "java" as const,
        code: `public class Main {
  static class Compte {
    double solde = 100.0;

    void deposer(double montant) {
      solde = solde + montant;
    }
  }

  public static void main(String[] args) {
    Compte compte = new Compte();
    compte.deposer(50.0);

    System.out.println("Solde : " + compte.solde + " $");
  }
}`,
      }
    }

    if (concept === "constructeurs") {
      return {
        language: "java" as const,
        code: `public class Main {
  static class Etudiant {
    String nom;
    int age;

    Etudiant(String nom, int age) {
      this.nom = nom;
      this.age = age;
    }
  }

  public static void main(String[] args) {
    Etudiant etudiant = new Etudiant("Sofia", 20);

    System.out.println(etudiant.nom + " a " + etudiant.age + " ans.");
  }
}`,
      }
    }

    if (concept === "encapsulation") {
      return {
        language: "java" as const,
        code: `public class Main {
  static class Thermostat {
    private int temperature = 20;

    public int getTemperature() {
      return temperature;
    }

    public void setTemperature(int valeur) {
      if (valeur >= 10 && valeur <= 30) {
        temperature = valeur;
      }
    }
  }

  public static void main(String[] args) {
    Thermostat thermostat = new Thermostat();
    thermostat.setTemperature(23);

    System.out.println("Température : " + thermostat.getTemperature());
  }
}`,
      }
    }

    if (concept === "heritage") {
      return {
        language: "java" as const,
        code: `public class Main {
  static class Animal {
    void manger() {
      System.out.println("L'animal mange.");
    }
  }

  static class Chien extends Animal {
    void aboyer() {
      System.out.println("Le chien aboie.");
    }
  }

  public static void main(String[] args) {
    Chien chien = new Chien();
    chien.manger();
    chien.aboyer();
  }
}`,
      }
    }

    if (concept === "polymorphisme") {
      return {
        language: "java" as const,
        code: `public class Main {
  static class Animal {
    void parler() {
      System.out.println("L'animal émet un son.");
    }
  }

  static class Chat extends Animal {
    @Override
    void parler() {
      System.out.println("Miaou !");
    }
  }

  public static void main(String[] args) {
    Animal animal = new Chat();
    animal.parler();
  }
}`,
      }
    }

    if (concept === "abstraction") {
      return {
        language: "java" as const,
        code: `public class Main {
  static abstract class Forme {
    abstract double calculerAire();
  }

  static class Rectangle extends Forme {
    double largeur = 4;
    double hauteur = 3;

    @Override
    double calculerAire() {
      return largeur * hauteur;
    }
  }

  public static void main(String[] args) {
    Forme forme = new Rectangle();
    System.out.println("Aire : " + forme.calculerAire());
  }
}`,
      }
    }

    if (concept === "interfaces") {
      return {
        language: "java" as const,
        code: `public class Main {
  interface Rechargeable {
    void recharger();
  }

  static class Telephone implements Rechargeable {
    @Override
    public void recharger() {
      System.out.println("Le téléphone se recharge.");
    }
  }

  public static void main(String[] args) {
    Rechargeable appareil = new Telephone();
    appareil.recharger();
  }
}`,
      }
    }
  }

  if (course === "420-112") {
    if (concept === "html") {
      return {
        language: "html" as const,
        code: `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Structure HTML</title>
</head>
<body>
  <header><h1>Mon site Web</h1></header>
  <main><p>Voici le contenu principal.</p></main>
  <footer>Créé avec HTML</footer>
</body>
</html>`,
      }
    }

    if (concept === "balises") {
      return {
        language: "html" as const,
        code: `<main>
  <h1>Les animaux du Québec</h1>
  <h2>Le castor</h2>
  <p>Le castor construit des barrages.</p>
  <ul>
    <li>Il vit près de l'eau.</li>
    <li>Il possède une large queue.</li>
  </ul>
</main>`,
      }
    }

    if (concept === "liens_images") {
      return {
        language: "html" as const,
        code: `<main>
  <h1>Découvrir Montréal</h1>
  <img
    src="https://picsum.photos/500/220"
    alt="Vue illustrative de Montréal"
  >
  <p>
    <a href="https://montreal.ca">Visiter le site de Montréal</a>
  </p>
</main>`,
      }
    }

    if (concept === "css") {
      return {
        language: "html" as const,
        code: `<style>
  body {
    background: #f5f3ff;
    color: #312e81;
    font-family: Arial, sans-serif;
    padding: 2rem;
  }

  .carte {
    background: white;
    border: 2px solid #8b5cf6;
    border-radius: 16px;
    padding: 1.5rem;
  }
</style>

<article class="carte">
  <h1>Une carte stylisée avec CSS</h1>
  <p>Les propriétés CSS contrôlent son apparence.</p>
</article>`,
      }
    }

    if (concept === "mise_en_page") {
      return {
        language: "html" as const,
        code: `<style>
  .conteneur {
    display: flex;
    gap: 1rem;
    padding: 1rem;
  }

  .colonne {
    flex: 1;
    background: #ede9fe;
    border-radius: 12px;
    padding: 1rem;
  }
</style>

<main class="conteneur">
  <section class="colonne"><h2>Cours</h2><p>Contenu du cours.</p></section>
  <section class="colonne"><h2>Exercices</h2><p>Activités pratiques.</p></section>
</main>`,
      }
    }

    if (concept === "responsive") {
      return {
        language: "html" as const,
        code: `<style>
  .grille {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
  }

  .carte {
    background: #ddd6fe;
    padding: 1rem;
    border-radius: 12px;
  }

  @media (max-width: 600px) {
    .grille { grid-template-columns: 1fr; }
  }
</style>

<main class="grille">
  <article class="carte">HTML</article>
  <article class="carte">CSS</article>
  <article class="carte">Responsive</article>
</main>`,
      }
    }
  }

  return getDefaultCodeForCourse(course)
}

function getDefaultCodeForCourse(course: CourseId) {
  if (course === "python") {
    return {
      language: "python" as const,
      code: `nom = "Alice"
age = 19

print(f"{nom} a {age} ans.")`,
    }
  }

  if (course === "420-112") {
    return {
      language: "html" as const,
      code: `<!DOCTYPE html>
<html>
<head>
  <title>Ma première page</title>
</head>
<body>
  <h1>Bienvenue sur ma page</h1>
  <p>Ceci est un paragraphe de texte.</p>
  <a href="https://www.example.com">Visitez mon site</a>
</body>
</html>`,
    }
  }

  if (course === "420-210") {
    return {
      language: "java" as const,
      code: `public class Main {
  public static void main(String[] args) {
    Voiture voiture = new Voiture();
    voiture.couleur = "rouge";

    System.out.println("Couleur : " + voiture.couleur);
  }
}

class Voiture {
  String couleur;
}`,
    }
  }

  return {
    language: "java" as const,
    code: `public class Main {
  public static void main(String[] args) {
    String nom = "Alice";
    System.out.println("Nom : " + nom);
  }
}`,
  }
}
