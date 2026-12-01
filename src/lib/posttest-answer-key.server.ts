import "server-only"
import type { CourseId } from "@/lib/learning-paths"

export const POSTTEST_ANSWER_KEYS: Record<CourseId, Record<string, number>> = {
  "420-111": { "111-post-q1": 1, "111-post-q2": 2, "111-post-q3": 0, "111-post-q4": 2, "111-post-q5": 0, "111-post-q6": 0, "111-post-q7": 1, "111-post-q8": 1, "111-post-q9": 0, "111-post-q10": 1 },
  "420-210": { "210-post-q1": 0, "210-post-q2": 1, "210-post-q3": 1, "210-post-q4": 0, "210-post-q5": 1, "210-post-q6": 0, "210-post-q7": 0, "210-post-q8": 1, "210-post-q9": 0, "210-post-q10": 2 },
  "420-112": { "112-post-q1": 0, "112-post-q2": 2, "112-post-q3": 1, "112-post-q4": 1, "112-post-q5": 1, "112-post-q6": 1, "112-post-q7": 0, "112-post-q8": 0, "112-post-q9": 1, "112-post-q10": 2 },
  python: {},
}
