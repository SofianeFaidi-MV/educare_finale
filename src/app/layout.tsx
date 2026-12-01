import type { Metadata } from "next"
import "./globals.css"
import { EducareProvider } from "@/context/EducareContext"
import { ParticipantGate } from "@/components/educare/ParticipantGate"
import { StudyFlowGate } from "@/components/educare/StudyFlowGate"

import { Inter } from "next/font/google"

const inter = Inter({
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "EduCare",
  description: "Coach pédagogique empathique",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <EducareProvider>
          <ParticipantGate>
            <StudyFlowGate>{children}</StudyFlowGate>
          </ParticipantGate>
        </EducareProvider>
      </body>
    </html>
  )
}
