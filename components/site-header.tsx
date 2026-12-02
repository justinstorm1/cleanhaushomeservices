"use client"

import * as React from "react"
import { Menu, Phone, X } from "lucide-react"

import { NAV, SITE, telHref } from "@/lib/site"
import { primaryButtonClass } from "@/components/field-styles"
import { cn } from "@/lib/utils"


export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-heading text-xl font-semibold tracking-tight", className)}>
      CleanHaus<span className="hidden font-sans text-sm font-medium text-muted-foreground min-[400px]:inline"> Home Services</span>
    </span>
  )
}

export function SiteHeader() {
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <a href="#top" className="mr-auto rounded-md" aria-label={`${SITE.name}, back to top`}>
          <Wordmark />
        </a>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1 text-sm font-medium">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="rounded-md px-3 py-2 text-muted-foreground transition-colors hover:text-foreground">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {SITE.phone && (
          <a href={telHref} className="hidden items-center gap-2 rounded-md px-2 py-2 text-sm font-semibold text-primary sm:flex">
            <Phone aria-hidden className="size-4" />
            {SITE.phone}
          </a>
        )}
        <a href="#quote" className={cn(primaryButtonClass, "px-3 py-2 text-sm sm:px-4 sm:py-2.5")}>
          <span className="sm:hidden">Free Walkthrough</span>
          <span className="hidden sm:inline">Request a Free Walkthrough</span>
        </a>
        <button
          type="button"
          className="-mr-2 rounded-md p-2 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X aria-hidden className="size-6" /> : <Menu aria-hidden className="size-6" />}
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        </button>
      </div>
      <nav id="mobile-nav" aria-label="Mobile" hidden={!open} className="border-t border-border bg-background lg:hidden">
        <ul className="mx-auto max-w-6xl space-y-1 px-4 py-3 sm:px-6">
          {NAV.map((n) => (
            <li key={n.href}>
              <a href={n.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3 text-base font-medium hover:bg-muted">
                {n.label}
              </a>
            </li>
          ))}
          {SITE.phone && (
            <li>
              <a href={telHref} className="flex items-center gap-2 rounded-lg px-3 py-3 text-base font-semibold text-primary hover:bg-muted">
                <Phone aria-hidden className="size-4" /> Call {SITE.phone}
              </a>
            </li>
          )}
          <li className="pt-2">
            <a href="#quote" onClick={() => setOpen(false)} className={cn(primaryButtonClass, "w-full")}>
              Request a Free Walkthrough
            </a>
          </li>
        </ul>
      </nav>
    </header>
  )
}

/** Sticky bottom call-to-action for phones; hidden while the hero or quote form is on screen. */
export function MobileCta() {
  const [show, setShow] = React.useState(false)

  React.useEffect(() => {
    const targets = ["hero", "quote"].map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    const visible = new Set<Element>()
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target)
        else visible.delete(e.target)
      }
      setShow(visible.size === 0)
    })
    targets.forEach((t) => io.observe(t))
    return () => io.disconnect()
  }, [])

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur transition-transform duration-300 sm:hidden",
        show ? "translate-y-0" : "pointer-events-none translate-y-full"
      )}
      aria-hidden={!show}
    >
      <div className="flex gap-2">
        {SITE.phone && (
          <a href={telHref} tabIndex={show ? 0 : -1} className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-primary/25 px-4 py-3 font-semibold text-primary">
            <Phone aria-hidden className="size-4" />
            Call
          </a>
        )}
        <a href="#quote" tabIndex={show ? 0 : -1} className={cn(primaryButtonClass, "flex-1")}>
          Request a Free Walkthrough
        </a>
      </div>
    </div>
  )
}
