"use client"

import { MotionConfig } from "framer-motion"
import { Toaster } from "@/components/ui/sonner"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      {children}
      <Toaster position="top-center" />
    </MotionConfig>
  )
}
