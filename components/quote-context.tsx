"use client"

import * as React from "react"
import type { ServiceKey } from "@/lib/pricing"

export type AttachedEstimate = {
  service: ServiceKey
  town: string
  lines: [string, number][] // empty for commercial
  total: string // "$464", "$600+" or "Free quote after a walkthrough"
  dirty: boolean
}

type Ctx = {
  attached: AttachedEstimate | null
  attach: (e: AttachedEstimate) => void
  clear: () => void
}

const QuoteContext = React.createContext<Ctx | null>(null)

export function QuoteProvider({ children }: { children: React.ReactNode }) {
  const [attached, setAttached] = React.useState<AttachedEstimate | null>(null)

  const attach = React.useCallback((e: AttachedEstimate) => {
    setAttached(e)
    const section = document.getElementById("quote")
    section?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    })
    // Move focus to the first field without jumping the scroll position.
    window.setTimeout(() => document.getElementById("q-name")?.focus({ preventScroll: true }), 400)
  }, [])

  const value = React.useMemo(
    () => ({ attached, attach, clear: () => setAttached(null) }),
    [attached, attach]
  )
  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>
}

export function useQuote() {
  const ctx = React.useContext(QuoteContext)
  if (!ctx) throw new Error("useQuote must be used inside <QuoteProvider>")
  return ctx
}
