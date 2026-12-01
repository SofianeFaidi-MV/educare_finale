/**
 * Fournisseur principal d’état d’EDUCARE.
 * Coordonne les données des cours, le suivi des apprentissages, les conversations,
 * les statistiques de progression et leur persistance dans le navigateur.
 */

"use client"

import { isCourseUnderMaintenance } from "@/lib/course-availability"

import { createContext, useContext, useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import type { CourseId } from "@/lib/learning-paths"

export type Message = {
  role: "user" | "assistant"
  text: string
  rating?: "up" | "down"
}

type MessagesByCourse = Record<CourseId, Message[]>

type CourseProgress = {
  progress: number
  currentStep: number
  questions: number
  badges: string[]
  studyTime: number
}

export type EditorExample = {
  code: string
  language: "java" | "python" | "html" | "css" | "javascript"
}

export type LearningAnswerRecord = {
  questionIndex: number
  answer: string
  feedback: string
}

export type TeachingElement = {
  key: string
  title: string
}

export type ConceptLearningState = {
  teaching: string
  exercise: string
  answer: string
  feedback: string
  questions: any[]
  currentQuestionIndex: number
  currentItem: any
  hasStartedLearning: boolean
  currentConcept: string
  showMore: boolean
  moreExplanation: string
  editorExample: EditorExample | null
  completed: boolean
  answerHistory: LearningAnswerRecord[]
  teachingElements: TeachingElement[]
  currentElementIndex: number
  elementExplanations: Record<string, string[]>
}

export type LearningState = ConceptLearningState & {
  conceptStates: Record<string, ConceptLearningState>
}

type EducareContextType = {
  hasHydrated: boolean
  participantCode: string | null
  setParticipantCode: (code: string) => void
  clearParticipantCode: () => void

  selectedCourse: CourseId | null
  setSelectedCourse: (course: CourseId | null) => void
  courseLocked: boolean
  lockCourse: (course: CourseId) => void

  messages: Message[]
  addMessage: (message: Message, course?: CourseId) => void
  resetMessages: () => void
  rateMessage: (index: number, rating: "up" | "down") => void

  progressByCourse: Record<CourseId, CourseProgress>
  advanceStep: () => void

  learningStateByCourse: Record<CourseId, LearningState>
  updateLearningState: (course: CourseId, state: Partial<LearningState>) => void
  updateConceptLearningState: (
    course: CourseId,
    concept: string,
    state: Partial<ConceptLearningState>
  ) => void
  resetLearningState: (course: CourseId) => void

  resetAllData: () => void
}

const EducareContext = createContext<EducareContextType | undefined>(undefined)

const STORAGE_KEYS = {
  participantCode: "educare_participant_code_v2",
  legacyParticipantCode: "educare_participant_code_v1",
  messages: "educare_messages_by_course_v1",
  legacyMessages: "educare_messages",
  progress: "educare_progress",
  selectedCourse: "educare_selected_course",
  courseLocked: "educare_course_locked_v1",
  learningState: "educare_learning_state_guided_elements_v3",
} as const

const COURSE_IDS: CourseId[] = ["420-111", "420-210", "420-112", "python"]
const INACTIVITY_TIMEOUT_MS = 60_000

function createDefaultMessagesByCourse(): MessagesByCourse {
  return {
    "420-111": [],
    "420-210": [],
    "420-112": [],
    python: [],
  }
}

function createDefaultConceptLearningState(): ConceptLearningState {
  return {
    teaching: "",
    exercise: "",
    answer: "",
    feedback: "",
    questions: [],
    currentQuestionIndex: 0,
    currentItem: null,
    hasStartedLearning: false,
    currentConcept: "",
    showMore: false,
    moreExplanation: "",
    editorExample: null,
    completed: false,
    answerHistory: [],
    teachingElements: [],
    currentElementIndex: 0,
    elementExplanations: {},
  }
}

function createDefaultLearningState(): LearningState {
  return {
    ...createDefaultConceptLearningState(),
    conceptStates: {},
  }
}

export const defaultLearningState = createDefaultLearningState()

const initialLearningStateByCourse: Record<CourseId, LearningState> = {
  "420-111": createDefaultLearningState(),
  "420-210": createDefaultLearningState(),
  "420-112": createDefaultLearningState(),
  python: createDefaultLearningState(),
}

const initialProgressByCourse: Record<CourseId, CourseProgress> = {
  "420-111": {
    progress: 0,
    currentStep: 0,
    questions: 0,
    badges: [],
    studyTime: 0,
  },
  "420-210": {
    progress: 0,
    currentStep: 0,
    questions: 0,
    badges: [],
    studyTime: 0,
  },
  "420-112": {
    progress: 0,
    currentStep: 0,
    questions: 0,
    badges: [],
    studyTime: 0,
  },
  python: {
    progress: 0,
    currentStep: 0,
    questions: 0,
    badges: [],
    studyTime: 0,
  },
}

function computeBadges(progress: CourseProgress) {
  const badges: string[] = []

  if (progress.questions >= 1) badges.push("Premier pas")
  if (progress.questions >= 10) badges.push("Curieux")
  if (progress.questions >= 20) badges.push("Explorateur")

  if (progress.currentStep >= 1) badges.push("Pratique")
  if (progress.currentStep >= 3) badges.push("Persévérant")
  if (progress.currentStep >= 5) badges.push("Expert")

  if (progress.studyTime >= 1800) badges.push("30 minutes")
  if (progress.progress >= 100) badges.push("Parcours terminé")

  return [...new Set(badges)]
}

function isCourseId(value: unknown): value is CourseId {
  return typeof value === "string" && COURSE_IDS.includes(value as CourseId)
}

function readStoredJson<T>(key: string): T | null {
  try {
    const value = localStorage.getItem(key)
    return value ? (JSON.parse(value) as T) : null
  } catch {
    localStorage.removeItem(key)
    return null
  }
}

function participantStorageKey(key: string, participantCode: string) {
  return `${key}:${participantCode.trim().toUpperCase()}`
}

export function EducareProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const lastActivityAt = useRef(Date.now())
  const [hasHydrated, setHasHydrated] = useState(false)
  const [participantCode, setParticipantCodeState] = useState<string | null>(null)
  const [selectedCourse, setSelectedCourseState] = useState<CourseId | null>(null)
  const [courseLocked, setCourseLocked] = useState(false)
  const [messagesByCourse, setMessagesByCourse] = useState<MessagesByCourse>(
    createDefaultMessagesByCourse
  )
  const [progressByCourse, setProgressByCourse] =
    useState<Record<CourseId, CourseProgress>>(initialProgressByCourse)

  const [learningStateByCourse, setLearningStateByCourse] =
    useState<Record<CourseId, LearningState>>(initialLearningStateByCourse)

  const messages = selectedCourse
    ? messagesByCourse[selectedCourse] ?? []
    : []

  useEffect(() => {
    const storedParticipantCode = localStorage.getItem(STORAGE_KEYS.participantCode)
    localStorage.removeItem(STORAGE_KEYS.legacyParticipantCode)
    const storageKey = (key: string) =>
      storedParticipantCode
        ? participantStorageKey(key, storedParticipantCode)
        : key
    const storedCourse =
      localStorage.getItem(storageKey(STORAGE_KEYS.selectedCourse)) ??
      localStorage.getItem(STORAGE_KEYS.selectedCourse)
    const restoredCourse = isCourseId(storedCourse) && !isCourseUnderMaintenance(storedCourse)
      ? storedCourse
      : null
    const storedCourseLocked = restoredCourse
      ? localStorage.getItem(storageKey(STORAGE_KEYS.courseLocked)) === "true"
      : false
    const storedMessages = readStoredJson<Partial<MessagesByCourse>>(
      storageKey(STORAGE_KEYS.messages)
    ) ?? readStoredJson<Partial<MessagesByCourse>>(
      STORAGE_KEYS.messages
    )
    const storedProgress = readStoredJson<Record<CourseId, CourseProgress>>(
      storageKey(STORAGE_KEYS.progress)
    ) ?? readStoredJson<Record<CourseId, CourseProgress>>(
      STORAGE_KEYS.progress
    )
    const storedLearningState = readStoredJson<Record<CourseId, LearningState>>(
      storageKey(STORAGE_KEYS.learningState)
    ) ?? readStoredJson<Record<CourseId, LearningState>>(
      STORAGE_KEYS.learningState
    )

    if (storedParticipantCode) setParticipantCodeState(storedParticipantCode)
    if (restoredCourse) setSelectedCourseState(restoredCourse)
    setCourseLocked(storedCourseLocked)

    if (storedMessages) {
      setMessagesByCourse({
        ...createDefaultMessagesByCourse(),
        ...storedMessages,
      })
    } else {
      const legacyMessages = readStoredJson<Message[]>(STORAGE_KEYS.legacyMessages)
      if (legacyMessages?.length) {
        setMessagesByCourse({
          ...createDefaultMessagesByCourse(),
          [restoredCourse ?? "420-111"]: legacyMessages,
        })
      }
    }

    if (storedProgress) {
      setProgressByCourse({
        ...initialProgressByCourse,
        ...storedProgress,
      })
    }
    if (storedLearningState) {
      setLearningStateByCourse({
        ...initialLearningStateByCourse,
        ...storedLearningState,
      })
    }
    setHasHydrated(true)
  }, [])

  useEffect(() => {
    if (!hasHydrated) return
    if (participantCode) {
      localStorage.setItem(STORAGE_KEYS.participantCode, participantCode)
    } else {
      localStorage.removeItem(STORAGE_KEYS.participantCode)
    }
  }, [hasHydrated, participantCode])

  useEffect(() => {
    if (!hasHydrated || !participantCode) return
    localStorage.setItem(
      participantStorageKey(STORAGE_KEYS.messages, participantCode),
      JSON.stringify(messagesByCourse)
    )
    localStorage.removeItem(STORAGE_KEYS.legacyMessages)
  }, [hasHydrated, messagesByCourse, participantCode])

  useEffect(() => {
    if (!hasHydrated || !participantCode) return
    localStorage.setItem(
      participantStorageKey(STORAGE_KEYS.progress, participantCode),
      JSON.stringify(progressByCourse)
    )
  }, [hasHydrated, participantCode, progressByCourse])

  useEffect(() => {
    if (!hasHydrated || !participantCode) return
    localStorage.setItem(
      participantStorageKey(STORAGE_KEYS.learningState, participantCode),
      JSON.stringify(learningStateByCourse)
    )
  }, [hasHydrated, learningStateByCourse, participantCode])

  useEffect(() => {
    if (!hasHydrated || !participantCode) return
    const key = participantStorageKey(
      STORAGE_KEYS.selectedCourse,
      participantCode
    )
    if (selectedCourse) {
      localStorage.setItem(key, selectedCourse)
    } else {
      localStorage.removeItem(key)
    }
  }, [hasHydrated, participantCode, selectedCourse])

  useEffect(() => {
    if (!hasHydrated || !participantCode) return
    const key = participantStorageKey(STORAGE_KEYS.courseLocked, participantCode)
    if (courseLocked) {
      localStorage.setItem(key, "true")
    } else {
      localStorage.removeItem(key)
    }
  }, [courseLocked, hasHydrated, participantCode])

  const isLearningRoute =
    pathname === "/learning" || pathname.startsWith("/learning/")

  useEffect(() => {
    if (!participantCode || !selectedCourse || !isLearningRoute) return

    const markAsActive = () => {
      lastActivityAt.current = Date.now()
    }

    const markAsActiveWhenVisible = () => {
      if (document.visibilityState === "visible") markAsActive()
    }

    markAsActive()
    window.addEventListener("pointerdown", markAsActive)
    window.addEventListener("keydown", markAsActive)
    window.addEventListener("scroll", markAsActive, { passive: true })
    window.addEventListener("touchstart", markAsActive, { passive: true })
    window.addEventListener("focus", markAsActive)
    document.addEventListener("visibilitychange", markAsActiveWhenVisible)

    return () => {
      window.removeEventListener("pointerdown", markAsActive)
      window.removeEventListener("keydown", markAsActive)
      window.removeEventListener("scroll", markAsActive)
      window.removeEventListener("touchstart", markAsActive)
      window.removeEventListener("focus", markAsActive)
      document.removeEventListener("visibilitychange", markAsActiveWhenVisible)
    }
  }, [isLearningRoute, participantCode, selectedCourse])

  useEffect(() => {
    if (!participantCode || !selectedCourse || !isLearningRoute) return

    const interval = setInterval(() => {
      const isInactive =
        Date.now() - lastActivityAt.current >= INACTIVITY_TIMEOUT_MS

      if (document.visibilityState !== "visible" || isInactive) return

      setProgressByCourse((previous) => {
        const current = previous[selectedCourse]
        const updated = {
          ...current,
          studyTime: current.studyTime + 1,
        }

        return {
          ...previous,
          [selectedCourse]: {
            ...updated,
            badges: computeBadges(updated),
          },
        }
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [isLearningRoute, participantCode, selectedCourse])

  function addMessage(message: Message, course = selectedCourse) {
    if (!course) return

    setMessagesByCourse((previous) => ({
      ...previous,
      [course]: [...(previous[course] ?? []), message],
    }))

    if (message.role === "user") {
      setProgressByCourse((previous) => {
        const current = previous[course]
        const updated = {
          ...current,
          questions: current.questions + 1,
        }

        return {
          ...previous,
          [course]: {
            ...updated,
            badges: computeBadges(updated),
          },
        }
      })
    }
  }

  function resetMessages() {
    if (!selectedCourse) return
    setMessagesByCourse((previous) => ({
      ...previous,
      [selectedCourse]: [],
    }))
  }

  function rateMessage(index: number, rating: "up" | "down") {
    if (!selectedCourse) return
    setMessagesByCourse((previous) => ({
      ...previous,
      [selectedCourse]: (previous[selectedCourse] ?? []).map((message, i) =>
        i === index ? { ...message, rating } : message
      ),
    }))
  }

  function updateLearningState(course: CourseId, state: Partial<LearningState>) {
    setLearningStateByCourse((previous) => ({
      ...previous,
      [course]: {
        ...previous[course],
        ...state,
      },
    }))
  }

  function updateConceptLearningState(
    course: CourseId,
    concept: string,
    state: Partial<ConceptLearningState>
  ) {
    setLearningStateByCourse((previous) => {
      const courseState = previous[course] ?? createDefaultLearningState()
      const existingConceptState =
        courseState.conceptStates?.[concept] ?? createDefaultConceptLearningState()
      const updatedConceptState: ConceptLearningState = {
        ...existingConceptState,
        ...state,
        currentConcept: concept,
      }

      return {
        ...previous,
        [course]: {
          ...courseState,
          ...updatedConceptState,
          conceptStates: {
            ...(courseState.conceptStates ?? {}),
            [concept]: updatedConceptState,
          },
        },
      }
    })
  }

  function resetLearningState(course: CourseId) {
    setLearningStateByCourse((previous) => ({
      ...previous,
      [course]: createDefaultLearningState(),
    }))
  }

  function setParticipantCode(code: string) {
    const normalizedCode = code.trim().toUpperCase()
    const storedCourse = localStorage.getItem(
      participantStorageKey(STORAGE_KEYS.selectedCourse, normalizedCode)
    )
    const storedMessages = readStoredJson<Partial<MessagesByCourse>>(
      participantStorageKey(STORAGE_KEYS.messages, normalizedCode)
    )
    const storedProgress = readStoredJson<Record<CourseId, CourseProgress>>(
      participantStorageKey(STORAGE_KEYS.progress, normalizedCode)
    )
    const storedLearningState = readStoredJson<Record<CourseId, LearningState>>(
      participantStorageKey(STORAGE_KEYS.learningState, normalizedCode)
    )
    const storedCourseLocked = localStorage.getItem(
      participantStorageKey(STORAGE_KEYS.courseLocked, normalizedCode)
    ) === "true"

    const restoredCourse = isCourseId(storedCourse) && !isCourseUnderMaintenance(storedCourse)
      ? storedCourse
      : null
    setSelectedCourseState(restoredCourse)
    setCourseLocked(storedCourseLocked && restoredCourse !== null)
    setMessagesByCourse({
      ...createDefaultMessagesByCourse(),
      ...storedMessages,
    })
    setProgressByCourse({
      ...initialProgressByCourse,
      ...storedProgress,
    })
    setLearningStateByCourse({
      ...initialLearningStateByCourse,
      ...storedLearningState,
    })
    setParticipantCodeState(normalizedCode)
  }

  function clearParticipantCode() {
    setParticipantCodeState(null)
    setSelectedCourseState(null)
    setCourseLocked(false)
    setMessagesByCourse(createDefaultMessagesByCourse())
    setProgressByCourse(initialProgressByCourse)
    setLearningStateByCourse(initialLearningStateByCourse)
    localStorage.removeItem(STORAGE_KEYS.participantCode)
  }

  function setSelectedCourse(course: CourseId | null) {
    if (course && isCourseUnderMaintenance(course)) return
    setSelectedCourseState(course)
    setCourseLocked(false)
  }

  function lockCourse(course: CourseId) {
    if (isCourseUnderMaintenance(course)) return
    setSelectedCourseState(course)
    setCourseLocked(true)
  }

  function advanceStep() {
    if (!selectedCourse) return

    const totalStepsByCourse: Record<CourseId, number> = {
      "420-111": 7,
      "420-210": 8,
      "420-112": 6,
      python: 17,
    }

    setProgressByCourse((previous) => {
      const current = previous[selectedCourse]
      const totalSteps = totalStepsByCourse[selectedCourse]
      const nextStep = Math.min(current.currentStep + 1, totalSteps)
      const nextProgress = Math.round((nextStep / totalSteps) * 100)

      const updated = {
        ...current,
        currentStep: nextStep,
        progress: nextProgress,
      }

      return {
        ...previous,
        [selectedCourse]: {
          ...updated,
          badges: computeBadges(updated),
        },
      }
    })
  }

  function resetAllData() {
    if (participantCode) {
      ;[
        STORAGE_KEYS.messages,
        STORAGE_KEYS.progress,
        STORAGE_KEYS.selectedCourse,
        STORAGE_KEYS.courseLocked,
        STORAGE_KEYS.learningState,
      ].forEach((key) =>
        localStorage.removeItem(participantStorageKey(key, participantCode))
      )
    }

    setParticipantCodeState(null)
    setSelectedCourseState(null)
    setCourseLocked(false)
    setMessagesByCourse(createDefaultMessagesByCourse())
    setProgressByCourse(initialProgressByCourse)
    setLearningStateByCourse(initialLearningStateByCourse)

    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key))
  }

  return (
    <EducareContext.Provider
      value={{
        hasHydrated,
        participantCode,
        setParticipantCode,
        clearParticipantCode,
        selectedCourse,
        setSelectedCourse,
        courseLocked,
        lockCourse,
        messages,
        addMessage,
        resetMessages,
        rateMessage,
        progressByCourse,
        advanceStep,
        learningStateByCourse,
        updateLearningState,
        updateConceptLearningState,
        resetLearningState,
        resetAllData,
      }}
    >
      {children}
    </EducareContext.Provider>
  )
}

export function useEducare() {
  const context = useContext(EducareContext)

  if (!context) {
    throw new Error("useEducare doit être utilisé dans EducareProvider")
  }

  return context
}
