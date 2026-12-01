import type { CourseId } from "@/lib/learning-paths"

const pythonUnderMaintenance = true

export function isCourseUnderMaintenance(course: CourseId): boolean {
  return course === "python" && pythonUnderMaintenance
}
