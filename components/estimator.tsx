"use client"

import * as React from "react"
import { ArrowRight, ChevronDown } from "lucide-react"

import {
  BASEBOARD_EXTRA,
  EXTRA_BATH,
  EXTRAS,
  FREQUENCIES,
  LAUNDRY_LOAD,
  OTHER_TOWN,
  SERVICES,
  TIERS,
  TOWNS,
  estimate,
  formatTotal,
  money,
  type ServiceKey,
} from "@/lib/pricing"
import { useQuote } from "@/components/quote-context"
import { chipClass, inputClass, labelClass, primaryButtonClass } from "@/components/field-styles"
import { cn } from "@/lib/utils"

export function Estimator() {
  const { attach } = useQuote()
  const [service, setService] = React.useState<ServiceKey | null>(null)
  const [frequency, setFrequency] = React.useState(1)
  const [tier, setTier] = React.useState(0)
  const [town, setTown] = React.useState("")
  const [extraBaths, setExtraBaths] = React.useState(0)
  const [extras, setExtras] = React.useState<number[]>([])
  const [laundryLoads, setLaundryLoads] = React.useState(0)
  const [dirty, setDirty] = React.useState(false)
  const [error, setError] = React.useState("")

  const isCommercial = service === "com"
  const result =
    service && (isCommercial || town)
      ? estimate({ service, frequency, tier, town, extraBaths, extras, laundryLoads })
      : null
  const price = result?.kind === "price" ? result : null

  function toggleExtra(i: number) {
    setExtras((xs) => (xs.includes(i) ? xs.filter((x) => x !== i) : [...xs, i].sort()))
  }

  function request() {
    if (!service) return setError("Choose what we’re cleaning.")
    if (!result) return setError("Select your town to see your price.")
    setError("")
    attach({
      service,
      town: town === OTHER_TOWN ? "Other town" : town,
      lines: price ? price.lines : [],
      total: price ? formatTotal(price) : "Free quote after a walkthrough",
      dirty,
    })
  }

  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-[0_24px_60px_-30px_rgb(20_38_63/0.35)] sm:p-7">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-semibold sm:text-2xl">Your price in seconds</h2>
        <span className="text-sm whitespace-nowrap text-muted-foreground">No sign-up</span>
      </div>

      <fieldset className="mt-5">
        <legend className={labelClass}>What are we cleaning?</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {SERVICES.map((s) => (
            <label key={s.key} className={cn(chipClass, "py-2.5")}>
              <input
                type="radio"
                name="est-service"
                value={s.key}
                checked={service === s.key}
                onChange={() => {
                  setService(s.key)
                  setError("")
                }}
                className="sr-only"
              />
              <span className="text-[0.95rem] font-semibold leading-tight">{s.short}</span>
              {s.tag && <span className="mt-0.5 text-xs font-medium text-primary">{s.tag}</span>}
            </label>
          ))}
        </div>
      </fieldset>

      {service === "rec" && (
        <fieldset className="mt-4">
          <legend className={labelClass}>How often?</legend>
          <div className="grid grid-cols-3 gap-2">
            {FREQUENCIES.map((f, i) => (
              <label key={f} className={cn(chipClass, "items-center px-2 py-2 text-center")}>
                <input
                  type="radio"
                  name="est-frequency"
                  checked={frequency === i}
                  onChange={() => setFrequency(i)}
                  className="sr-only"
                />
                <span className="text-sm font-semibold">{f}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {!isCommercial && (
        <div className="mt-4 grid gap-4">
          <div>
            <label htmlFor="est-tier" className={labelClass}>
              Home size
            </label>
            <select id="est-tier" className={inputClass} value={tier} onChange={(e) => setTier(+e.target.value)}>
              {TIERS.map((t, i) => (
                <option key={t.name} value={i}>
                  {t.name} ({t.label})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="est-town" className={labelClass}>
              Your town
            </label>
            <select
              id="est-town"
              className={inputClass}
              value={town}
              onChange={(e) => {
                setTown(e.target.value)
                setError("")
              }}
            >
              <option value="">Select your town</option>
              {TOWNS.map((t) => (
                <option key={t.name} value={t.name}>
                  {t.name}
                </option>
              ))}
              <option value={OTHER_TOWN}>Other town (we’ll confirm your price)</option>
            </select>
          </div>
        </div>
      )}

      {!isCommercial && (
        <details className="group mt-4 rounded-xl border border-border bg-muted/50">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
            Extra bathrooms, add-ons and laundry
            <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
          </summary>
          <div className="space-y-4 px-4 pb-4">
            <div>
              <label htmlFor="est-bath" className={labelClass}>
                Extra bathrooms beyond those listed
              </label>
              <select id="est-bath" className={inputClass} value={extraBaths} onChange={(e) => setExtraBaths(+e.target.value)}>
                <option value={0}>None</option>
                {[1, 2, 3].map((n) => (
                  <option key={n} value={n}>
                    {n} extra (+{money(n * EXTRA_BATH)})
                  </option>
                ))}
              </select>
            </div>
            <fieldset>
              <legend className={labelClass}>Add-ons (optional)</legend>
              <ul className="divide-y divide-border rounded-lg border border-border bg-card">
                {EXTRAS.map((x, i) => {
                  const included = service === "deep" && i === BASEBOARD_EXTRA
                  return (
                    <li key={x.name}>
                      <label className="flex cursor-pointer items-center gap-3 px-3 py-2.5 text-sm">
                        <input
                          type="checkbox"
                          className="size-5 accent-primary"
                          checked={included || extras.includes(i)}
                          disabled={included}
                          onChange={() => toggleExtra(i)}
                        />
                        <span className="flex-1">{x.name}</span>
                        <span className="font-semibold tabular-nums">
                          {included ? "Included" : money(x.price)}
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            </fieldset>
            <div>
              <label htmlFor="est-loads" className={labelClass}>
                Laundry, wash and dry ({money(LAUNDRY_LOAD)} per load)
              </label>
              <select id="est-loads" className={inputClass} value={laundryLoads} onChange={(e) => setLaundryLoads(+e.target.value)}>
                {[0, 1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n === 0 ? "No laundry" : `${n} load${n > 1 ? "s" : ""}`}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input
                type="checkbox"
                className="mt-0.5 size-5 shrink-0 accent-primary"
                checked={dirty}
                onChange={(e) => setDirty(e.target.checked)}
              />
              <span>
                My home is dirtier than normal (built-up grease, a long time since the last cleaning, pets, etc.)
              </span>
            </label>
          </div>
        </details>
      )}

      <div className="mt-5 rounded-2xl bg-secondary p-4 sm:p-5">
        <div aria-live="polite" aria-atomic="true">
          {isCommercial ? (
            <>
              <p className="text-sm text-muted-foreground">Commercial cleaning</p>
              <p className="font-heading text-2xl font-semibold text-primary">Free quote after a walkthrough</p>
            </>
          ) : price ? (
            <>
              <p className="text-sm text-muted-foreground">Estimated price</p>
              <p className="font-heading text-4xl font-semibold tabular-nums text-primary">{formatTotal(price)}</p>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">Estimated price</p>
              <p className="font-heading text-2xl font-semibold text-muted-foreground">
                {service ? "Select your town" : "Pick a service"}
              </p>
            </>
          )}
        </div>
        {price && (
          <details className="mt-2 text-sm">
            <summary className="cursor-pointer text-primary underline underline-offset-4">See breakdown</summary>
            <ul className="mt-2 space-y-1">
              {price.lines.map(([label, amount]) => (
                <li key={label} className="flex justify-between gap-4 border-b border-dashed border-border py-1">
                  <span>{label}</span>
                  <span className="tabular-nums">{money(amount)}</span>
                </li>
              ))}
            </ul>
          </details>
        )}
        {price?.openEnded && (
          <p className="mt-2 text-sm text-muted-foreground">
            “+” means a starting price for larger homes. We’ll confirm the final price with you.
          </p>
        )}
        {(dirty || town === OTHER_TOWN) && price && (
          <p className="mt-2 text-sm text-muted-foreground">
            {town === OTHER_TOWN && "We’ll confirm pricing for your town. "}
            {dirty && "Any extra charge for a dirtier-than-normal home is discussed with you first."}
          </p>
        )}
        <button type="button" onClick={request} className={cn(primaryButtonClass, "mt-4 w-full")}>
          {isCommercial ? "Request a free walkthrough" : "Request a Free Quote"}
          <ArrowRight aria-hidden className="size-4" />
        </button>
        <p role="alert" className="mt-2 min-h-5 text-sm font-medium text-destructive">
          {error}
        </p>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        Prices are for homes in a moderate state of dirtiness. Nothing is booked until we confirm with you.
      </p>
    </div>
  )
}
