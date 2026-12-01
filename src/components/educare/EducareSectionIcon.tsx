import { BotMessageSquare, BrainCircuit, Waypoints } from "lucide-react"

type IconVariant = "knowledge" | "journey" | "conversation"

const variants = {
  knowledge: {
    icon: BrainCircuit,
    gradient: "from-fuchsia-500 via-violet-500 to-indigo-600",
    glow: "shadow-violet-500/30",
  },
  journey: {
    icon: Waypoints,
    gradient: "from-cyan-400 via-blue-500 to-violet-600",
    glow: "shadow-blue-500/30",
  },
  conversation: {
    icon: BotMessageSquare,
    gradient: "from-emerald-400 via-cyan-500 to-blue-600",
    glow: "shadow-cyan-500/30",
  },
} as const

export function EducareSectionIcon({ variant, className = "size-12" }: { variant: IconVariant; className?: string }) {
  const config = variants[variant]
  const Icon = config.icon

  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-gradient-to-br ${config.gradient} ${config.glow} ${className} shadow-lg`} aria-hidden="true">
      <span className="absolute inset-1 rounded-xl border border-white/15" />
      <Icon className="relative z-10 size-[55%] text-white" strokeWidth={2.2} />
      <span className="absolute -right-1 -top-1 size-3 rounded-full border-2 border-[#1c1c1c] bg-amber-300 shadow-sm shadow-amber-300/60" />
    </span>
  )
}
