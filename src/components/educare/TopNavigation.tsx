/**
 * Navigation principale de la version enseignants d’EDUCARE.
 */

"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ChartNoAxesCombined,
  GraduationCap,
  MessagesSquare,
  Route,
} from "lucide-react"

import { Button } from "@/components/ui/button"

const links = [
  {
    href: "/chat",
    label: "Conversation",
    icon: MessagesSquare,
  },
  {
    href: "/learning",
    label: "Parcours",
    icon: Route,
  },
  {
    href: "/dashboard",
    label: "Progression",
    icon: ChartNoAxesCombined,
  },
]

export function TopNavigation() {
  const pathname = usePathname()

  return (
    <div className="flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <nav
        className="flex w-full min-w-0 gap-2 overflow-x-auto pb-1 sm:w-auto sm:flex-wrap sm:overflow-visible sm:pb-0"
        aria-label="Navigation principale"
      >
        {links.map((link) => {
          const isActive = pathname === link.href
          const Icon = link.icon

          return (
            <Button
              key={link.href}
              asChild
              variant={isActive ? "default" : "outline"}
              className={
                isActive
                  ? "shrink-0 whitespace-nowrap border-violet-400 bg-gradient-to-r from-violet-700 to-violet-600 text-white shadow-lg"
                  : "shrink-0 whitespace-nowrap border-[#3a3b4a] bg-[#252633] text-white hover:border-violet-400 hover:bg-[#2f3142]"
              }
            >
              <Link
                href={link.href}
                className="flex items-center gap-2"
              >
                <Icon className="size-4" aria-hidden="true" />
                <span>{link.label}</span>
              </Link>
            </Button>
          )
        })}
      </nav>
{/* 
      <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-2 text-sm text-violet-200 sm:ml-auto">
        <GraduationCap className="size-4" aria-hidden="true" />
        Version enseignants
      </span> */}
    </div>
  )
}