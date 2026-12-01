"use client"

import { CourseSelector } from "@/components/educare/CourseSelector"
import { ConversationChatArea } from "@/components/educare/ConversationChatArea"
import { TopNavigation } from "@/components/educare/TopNavigation"
import { EducareSectionIcon } from "@/components/educare/EducareSectionIcon"

export default function ChatPage() {
  return (
    <main className="flex h-dvh min-w-0 flex-col overflow-hidden bg-[#232323] bg-[radial-gradient(rgba(255,255,255,0.10)_1.3px,transparent_1.3px)] bg-[length:34px_34px] text-white">
      {/* Cette zone ne défile plus */}
      <header className="relative z-50 shrink-0 border-b border-violet-400/20 bg-[#1c1c1c] px-4 py-3 shadow-xl shadow-black/40 sm:px-6 sm:py-5 lg:px-10">
        <div className="flex min-w-0 flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <div className="shrink-0">
              <span
  className="shrink-0 text-xs font-semibold text-zinc-400"
  title="Copyright SFC"
>
  © SFC
</span>
            </div>

            <h1 className="min-w-0 break-words text-xl font-black leading-tight sm:text-2xl">
              EduCare — Conversation
            </h1>
          </div>

          <div className="w-full min-w-0 overflow-x-auto pb-1 xl:w-auto xl:shrink-0 xl:pb-0">
            <TopNavigation />
          </div>
        </div>

        <div className="mx-auto mt-3 w-full min-w-0 max-w-7xl">
          <CourseSelector />
        </div>
      </header>

      {/* Seule cette zone défile */}
      <section className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain">
        <ConversationChatArea />
      </section>
    </main>
  )
}