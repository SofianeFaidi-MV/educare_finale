import { LearningShell } from "@/components/educare/LearningShell"
import { LearningHeader } from "@/components/educare/LearningHeader"
import { LearningPathPanel } from "@/components/educare/LearningPathPanel"

export default function LearningPage() {
  return (
    <LearningShell>
      <LearningHeader />

      <div className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-4 px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="min-w-0 overflow-visible md:h-[calc(100vh-150px)] md:overflow-hidden">
          <div className="min-w-0 max-w-full md:h-full md:overflow-y-auto md:pr-2">
            <LearningPathPanel />
          </div>
        </div>
      </div>
    </LearningShell>
  )
}