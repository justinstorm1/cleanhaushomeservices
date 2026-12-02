export const inputClass =
  "block w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-base text-foreground shadow-xs transition-colors placeholder:text-muted-foreground/80 hover:border-ring/60 focus-visible:border-ring aria-invalid:border-destructive"

export const labelClass = "mb-1.5 block text-sm font-semibold"

/** A native radio/checkbox visually hidden inside a styled label "chip". */
export const chipClass =
  "relative flex cursor-pointer flex-col rounded-xl border-2 border-border bg-card px-3.5 py-3 transition-colors hover:border-ring/50 has-[:checked]:border-primary has-[:checked]:bg-secondary has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring"

export const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-base font-semibold text-primary-foreground shadow-sm transition-[background-color,transform] hover:bg-primary/90 active:translate-y-px disabled:opacity-60"

export const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border-2 border-primary/25 bg-card px-5 py-3 text-base font-semibold text-primary transition-colors hover:border-primary/60 hover:bg-secondary"
