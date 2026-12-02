"use client"

import * as React from "react"
import { Send, X } from "lucide-react"

import { ARRIVAL_WINDOWS, SERVICES, money } from "@/lib/pricing"
import { SITE, telHref } from "@/lib/site"
import { useQuote } from "@/components/quote-context"
import { chipClass, inputClass, labelClass, primaryButtonClass } from "@/components/field-styles"
import { cn } from "@/lib/utils"

const NOT_SURE = "visit"

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "handoff"; via: "WhatsApp" | "email"; href: string }
  | { kind: "error"; message: string }

type Errors = Partial<Record<"name" | "contact" | "address" | "zip" | "service", string>>

function todayISO() {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

export function QuoteForm() {
  const { attached, clear } = useQuote()
  const [method, setMethod] = React.useState<"phone" | "email">("phone")
  const [service, setService] = React.useState("")
  const [errors, setErrors] = React.useState<Errors>({})
  const [status, setStatus] = React.useState<Status>({ kind: "idle" })
  const formRef = React.useRef<HTMLFormElement>(null)

  // Pre-select the service when a new estimate is attached.
  const [prevAttached, setPrevAttached] = React.useState(attached)
  if (attached !== prevAttached) {
    setPrevAttached(attached)
    if (attached) setService(attached.service)
  }

  function validate(fd: FormData): Errors {
    const e: Errors = {}
    const contact = String(fd.get("contact") || "").trim()
    if (!String(fd.get("name") || "").trim()) e.name = "Please enter your name."
    if (method === "phone" && contact.replace(/\D/g, "").length < 10)
      e.contact = "Please enter a phone number with area code."
    if (method === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact))
      e.contact = "Please enter a valid email address."
    if (String(fd.get("address") || "").trim().length < 5) e.address = "Please enter your street address."
    if (!/^\d{5}$/.test(String(fd.get("zip") || "").trim())) e.zip = "Please enter a 5-digit ZIP code."
    if (!fd.get("service")) e.service = "Please choose a service."
    return e
  }

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    if (status.kind === "sending") return
    const fd = new FormData(ev.currentTarget)
    const e = validate(fd)
    setErrors(e)
    const firstBad = (["name", "contact", "address", "zip", "service"] as const).find((k) => e[k])
    if (firstBad) {
      document.getElementById(`q-${firstBad}`)?.focus()
      return
    }
    if (fd.get("_gotcha")) return // spam honeypot

    const serviceValue = String(fd.get("service"))
    const serviceName =
      serviceValue === NOT_SURE
        ? "Not sure yet – help me choose"
        : SERVICES.find((s) => s.key === serviceValue)?.name ?? serviceValue
    // Only include the estimate if it still matches the chosen service.
    const est = attached && attached.service === serviceValue ? attached : null

    const data = {
      name: String(fd.get("name")).trim(),
      contactMethod: method === "phone" ? "Phone" : "Email",
      [method]: String(fd.get("contact")).trim(),
      address: String(fd.get("address")).trim(),
      zip: String(fd.get("zip")).trim(),
      service: serviceName,
      town: est?.town ?? "",
      preferredDate: String(fd.get("date") || ""),
      arrivalWindow: String(fd.get("window") || ""),
      details: String(fd.get("details") || "").trim(),
      estimate: est ? [...est.lines.map(([l, a]) => `${l}: ${money(a)}`), `Estimated price: ${est.total}`].join("\n") : "",
      dirtierThanNormal: est?.dirty ? "Yes" : "No",
    }

    const text = [
      `Free walkthrough request – ${SITE.name}`,
      "",
      `Name: ${data.name}`,
      `${data.contactMethod}: ${data[method]}`,
      `Address: ${data.address}`,
      `ZIP: ${data.zip}${data.town ? ` (${data.town})` : ""}`,
      `Service: ${data.service}`,
      data.preferredDate || data.arrivalWindow
        ? `Preferred date: ${data.preferredDate || "Any"} · ${data.arrivalWindow || "Any time"}`
        : "",
      data.estimate ? `\n${data.estimate}` : "",
      est ? `Home dirtier than normal: ${data.dirtierThanNormal}` : "",
      data.details ? `Details: ${data.details}` : "",
    ]
      .filter(Boolean)
      .join("\n")

    if (SITE.quoteEndpoint) {
      setStatus({ kind: "sending" })
      try {
        const res = await fetch(SITE.quoteEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ ...data, _subject: `Walkthrough request – ${data.name}`, message: text }),
        })
        if (!res.ok) throw new Error(String(res.status))
        setStatus({ kind: "sent" })
        formRef.current?.reset()
        setService("")
        clear()
      } catch {
        setStatus({
          kind: "error",
          message: "Sorry, your request didn’t go through. Please try again" + (SITE.phone ? ` or call us at ${SITE.phone}.` : "."),
        })
      }
      return
    }

    if (SITE.whatsapp) {
      const href = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`
      window.open(href, "_blank", "noopener")
      setStatus({ kind: "handoff", via: "WhatsApp", href })
      return
    }

    if (SITE.email) {
      const href = `mailto:${SITE.email}?subject=${encodeURIComponent(`Walkthrough request – ${data.name}`)}&body=${encodeURIComponent(text)}`
      window.location.href = href
      setStatus({ kind: "handoff", via: "email", href })
      return
    }

    setStatus({
      kind: "error",
      message:
        "Sorry, online requests aren’t connected yet, so your request was not sent." +
        (SITE.phone ? ` Please call us at ${SITE.phone}.` : ""),
    })
  }

  if (status.kind === "sent") {
    return (
      <div role="status" className="rounded-2xl bg-success p-6 text-success-foreground">
        <h3 className="text-xl font-semibold">Thank you, we received your request.</h3>
        <p className="mt-2">We’ll contact you to confirm.</p>
        {SITE.bookingUrl && (
          <p className="mt-3">
            Want to pick a time now?{" "}
            <a className="font-semibold underline underline-offset-4" href={SITE.bookingUrl} target="_blank" rel="noopener noreferrer">
              Choose your date and time
            </a>
            .
          </p>
        )}
        <button type="button" className="mt-4 text-sm font-semibold underline underline-offset-4" onClick={() => setStatus({ kind: "idle" })}>
          Send another request
        </button>
      </div>
    )
  }

  const err = (k: keyof Errors) =>
    errors[k] ? (
      <p id={`q-${k}-err`} className="mt-1.5 text-sm font-medium text-destructive">
        {errors[k]}
      </p>
    ) : null
  const a11y = (k: keyof Errors) =>
    errors[k] ? { "aria-invalid": true as const, "aria-describedby": `q-${k}-err` } : {}

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="space-y-5" aria-label="Request a free walkthrough">
      {attached && (
        <div className="rounded-xl border border-primary/30 bg-secondary p-4 text-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold">Your estimate is attached</p>
              <p className="text-muted-foreground">
                {SERVICES.find((s) => s.key === attached.service)?.name}
                {attached.town && ` · ${attached.town}`} · <span className="font-semibold text-foreground">{attached.total}</span>
              </p>
              {attached.service !== service && service && (
                <p className="mt-1 text-muted-foreground">It won’t be sent because you chose a different service below.</p>
              )}
            </div>
            <button type="button" onClick={clear} className="rounded-md p-1 text-muted-foreground hover:text-foreground" aria-label="Remove attached estimate">
              <X className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      )}

      <div>
        <label htmlFor="q-name" className={labelClass}>
          Name
        </label>
        <input id="q-name" name="name" autoComplete="name" className={inputClass} required {...a11y("name")} />
        {err("name")}
      </div>

      <fieldset>
        <legend className={labelClass}>How should we reach you?</legend>
        <div className="mb-2 grid grid-cols-2 gap-2">
          {(["phone", "email"] as const).map((m) => (
            <label key={m} className={cn(chipClass, "items-center py-2 text-center")}>
              <input type="radio" name="method" value={m} checked={method === m} onChange={() => setMethod(m)} className="sr-only" />
              <span className="text-sm font-semibold">{m === "phone" ? "Phone" : "Email"}</span>
            </label>
          ))}
        </div>
        <label htmlFor="q-contact" className="sr-only">
          {method === "phone" ? "Phone number" : "Email address"}
        </label>
        <input
          key={method}
          id="q-contact"
          name="contact"
          type={method === "phone" ? "tel" : "email"}
          inputMode={method === "phone" ? "tel" : "email"}
          autoComplete={method === "phone" ? "tel" : "email"}
          placeholder={method === "phone" ? "Phone number" : "you@example.com"}
          className={inputClass}
          required
          {...a11y("contact")}
        />
        {err("contact")}
      </fieldset>

      <div>
        <label htmlFor="q-address" className={labelClass}>
          Street address
        </label>
        <input
          id="q-address"
          name="address"
          autoComplete="street-address"
          placeholder="123 Main St, Apt 4"
          className={inputClass}
          required
          {...a11y("address")}
        />
        {err("address")}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="q-zip" className={labelClass}>
            ZIP code
          </label>
          <input
            id="q-zip"
            name="zip"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            className={inputClass}
            required
            {...a11y("zip")}
          />
          {err("zip")}
        </div>
        <div>
          <label htmlFor="q-service" className={labelClass}>
            Service
          </label>
          <select
            id="q-service"
            name="service"
            className={inputClass}
            value={service}
            onChange={(e) => setService(e.target.value)}
            required
            {...a11y("service")}
          >
            <option value="">Choose a service</option>
            {SERVICES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.name}
              </option>
            ))}
            <option value={NOT_SURE}>Not sure yet – help me choose</option>
          </select>
          {err("service")}
        </div>
      </div>

      <details className="group rounded-xl border border-border">
        <summary className="cursor-pointer rounded-xl px-4 py-3 text-sm font-semibold">
          Preferred date and arrival window <span className="font-normal text-muted-foreground">(optional)</span>
        </summary>
        <div className="grid gap-4 px-4 pb-4 sm:grid-cols-2">
          <div>
            <label htmlFor="q-date" className={labelClass}>
              Preferred date
            </label>
            <input id="q-date" name="date" type="date" onFocus={(e) => (e.currentTarget.min = todayISO())} className={inputClass} />
          </div>
          <div>
            <label htmlFor="q-window" className={labelClass}>
              Arrival window
            </label>
            <select id="q-window" name="window" className={inputClass} defaultValue="">
              <option value="">Any time</option>
              {ARRIVAL_WINDOWS.map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
          </div>
        </div>
      </details>

      <div>
        <label htmlFor="q-details" className={labelClass}>
          Anything we should know? <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <textarea
          id="q-details"
          name="details"
          rows={3}
          placeholder="Pets, access, areas that need extra attention…"
          className={inputClass}
        />
      </div>

      {/* Honeypot: hidden from people, often filled in by spam bots */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Leave this empty
          <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <button type="submit" className={cn(primaryButtonClass, "w-full sm:w-auto")} disabled={status.kind === "sending"}>
        <Send aria-hidden className="size-4" />
        {status.kind === "sending" ? "Sending…" : "Request a Free Walkthrough"}
      </button>

      <div aria-live="polite">
        {status.kind === "handoff" && (
          <div className="rounded-xl bg-warn p-4 text-sm text-warn-foreground">
            <p className="font-semibold">Almost done: your request hasn’t been sent yet.</p>
            <p className="mt-1">
              We opened {status.via === "WhatsApp" ? "WhatsApp" : "your email app"} with your request filled in. Press{" "}
              <b>Send</b> there to send it to us.{" "}
              <a className="font-semibold underline underline-offset-4" href={status.href} target={status.via === "WhatsApp" ? "_blank" : undefined} rel="noopener noreferrer">
                Open it again
              </a>
              {SITE.phone && (
                <>
                  {" "}or call <a className="font-semibold underline underline-offset-4" href={telHref}>{SITE.phone}</a>
                </>
              )}
              .
            </p>
          </div>
        )}
        {status.kind === "error" && (
          <p role="alert" className="rounded-xl bg-destructive/10 p-4 text-sm font-medium text-destructive">
            {status.message}
          </p>
        )}
      </div>
    </form>
  )
}
