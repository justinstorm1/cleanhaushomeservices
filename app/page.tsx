import {
  ArrowRight,
  Building2,
  CalendarCheck,
  Check,
  ChevronDown,
  Clock,
  House,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Repeat,
  ShieldCheck,
  Sparkles,
  Truck,
  type LucideIcon,
} from "lucide-react"

import { Estimator } from "@/components/estimator"
import { primaryButtonClass, secondaryButtonClass } from "@/components/field-styles"
import { QuoteProvider } from "@/components/quote-context"
import { QuoteForm } from "@/components/quote-form"
import { MobileCta, SiteHeader, Wordmark } from "@/components/site-header"
import {
  ARRIVAL_WINDOWS,
  EXTRA_BATH,
  EXTRAS,
  LAUNDRY_LOAD,
  SERVICES,
  TOWNS,
  money,
  type ServiceKey,
} from "@/lib/pricing"
import { NAV, SITE, telHref } from "@/lib/site"
import { cn } from "@/lib/utils"

const SERVICE_ICONS: Record<ServiceKey, LucideIcon> = {
  std: House,
  rec: Repeat,
  deep: Sparkles,
  move: Truck,
  com: Building2,
}

const FAQS: { q: string; a: React.ReactNode }[] = [
  {
    q: "Is the online estimate my final price?",
    a: "Estimates are for homes in a moderate state of dirtiness. If your home needs more than that, an extra charge may apply. It is always discussed with you first, and you can accept it or not. For the largest homes, prices marked with “+” are starting prices that we confirm with you.",
  },
  {
    q: "Do I have to sign a contract for recurring cleaning?",
    a: "No. Recurring cleaning (weekly, every 2 weeks or monthly) has no long-term contract, and it’s our lowest price per visit.",
  },
  {
    q: "What’s the difference between a standard and a deep cleaning?",
    a: "A standard cleaning covers floors, kitchen surfaces, bathrooms, dusting, mirrors and glass, and trash. A deep cleaning includes all of that plus baseboards, built-up dirt and fine details.",
  },
  {
    q: "Can you see my home before giving me a price?",
    a: "Yes. Request a free in-person quote by choosing “Not sure yet – free in-person quote” in the quote form.",
  },
  {
    q: "When will the cleaner arrive?",
    a: `You can ask for a preferred date and one of three arrival windows: ${ARRIVAL_WINDOWS.join(", ")}. We’ll contact you to confirm.`,
  },
  {
    q: "Do you clean offices?",
    a: "Yes. Commercial cleaning covers floors, surfaces, break areas and bathrooms (disinfected and restocked). We give you a custom quote after a free walkthrough.",
  },
  {
    q: "My town isn’t on the list. Can you still help?",
    a: "Possibly. Send a quote request with your ZIP code and we’ll confirm whether we serve your area and what it costs.",
  },
]

function jsonLd() {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: SITE.name,
    url: SITE.url,
    description:
      "Standard, recurring, deep, move-in/move-out and commercial cleaning with up-front online estimates.",
    areaServed: TOWNS.map((t) => ({ "@type": "City", name: t.name })),
    makesOffer: SERVICES.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.name, description: s.description },
    })),
  }
  if (SITE.phone) data.telephone = SITE.phone
  if (SITE.email) data.email = SITE.email
  return JSON.stringify(data).replace(/</g, "\\u003c")
}

function SectionHeading({ eyebrow, title, children, id }: { eyebrow: string; title: string; children?: React.ReactNode; id: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-semibold tracking-wide text-primary uppercase">{eyebrow}</p>
      <h2 id={id} className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h2>
      {children && <p className="mt-4 text-lg text-muted-foreground">{children}</p>}
    </div>
  )
}

export default function Page() {
  const featuredTowns = ["Summit", "Westfield", "Montclair", "Short Hills"]

  return (
    <QuoteProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd() }} />
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <div id="top" />
      <SiteHeader />

      <main id="main" className="pb-24 sm:pb-0">
        {/* HERO */}
        <section
          id="hero"
          aria-labelledby="hero-title"
          className="relative overflow-hidden bg-[radial-gradient(ellipse_80%_60%_at_10%_0%,var(--secondary),transparent_70%),radial-gradient(ellipse_60%_50%_at_100%_100%,var(--warm),transparent_70%)]"
        >
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-14 lg:py-24">
            <div className="reveal">
              <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-sm font-medium text-muted-foreground">
                <MapPin aria-hidden className="size-4 text-primary" />
                Serving {featuredTowns.join(", ")} and {TOWNS.length - featuredTowns.length} more towns
              </p>
              <h1 id="hero-title" className="mt-5 text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                A spotless home, with the price up front.
              </h1>
              <p className="mt-5 max-w-xl text-lg text-muted-foreground sm:text-xl">
                CleanHaus handles one-time, recurring, deep and move-in/move-out cleaning for homes, plus offices and
                business spaces. Pick your service, home size and town to see your estimate in seconds.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#quote" className={primaryButtonClass}>
                  Request a Free Quote <ArrowRight aria-hidden className="size-4" />
                </a>
                <a href="#estimate" className={cn(secondaryButtonClass, "lg:hidden")}>
                  See my price
                </a>
                <a href="#services" className={cn(secondaryButtonClass, "hidden lg:inline-flex")}>
                  Explore services
                </a>
              </div>
              <ul className="mt-8 grid gap-3 text-[0.95rem] sm:grid-cols-1">
                {[
                  "No long-term contract on recurring cleaning",
                  "Any extra charge is discussed with you first",
                  "Free in-person quotes available",
                ].map((t) => (
                  <li key={t} className="flex items-center gap-3">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                      <Check aria-hidden className="size-3.5" strokeWidth={3} />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div id="estimate" className="reveal reveal-delay scroll-mt-24">
              <Estimator />
            </div>
          </div>
        </section>

        {/* SERVICES */}
        <section id="services" aria-labelledby="services-title" className="py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading id="services-title" eyebrow="Services" title="Cleaning for every kind of week">
              From a single top-to-bottom clean to a regular schedule, choose what fits your home.
            </SectionHeading>
            <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map((s) => {
                const Icon = SERVICE_ICONS[s.key]
                return (
                  <li
                    key={s.key}
                    className={cn(
                      "relative flex flex-col rounded-2xl border border-border bg-card p-6 transition-shadow hover:shadow-lg",
                      s.key === "rec" && "border-primary/40 ring-1 ring-primary/20"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid size-11 place-items-center rounded-xl bg-secondary text-primary">
                        <Icon aria-hidden className="size-5" />
                      </span>
                      {s.tag && (
                        <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">{s.tag}</span>
                      )}
                    </div>
                    <h3 className="mt-5 text-xl font-semibold">{s.name}</h3>
                    <p className="mt-1 text-muted-foreground">{s.description}</p>
                    <ul className="mt-4 space-y-2 text-[0.95rem]">
                      {s.includes.map((i) => (
                        <li key={i} className="flex gap-2.5">
                          <Check aria-hidden className="mt-1 size-4 shrink-0 text-primary" />
                          {i}
                        </li>
                      ))}
                    </ul>
                  </li>
                )
              })}
              <li className="flex flex-col justify-center rounded-2xl bg-primary p-6 text-primary-foreground">
                <h3 className="text-xl font-semibold">Not sure which one you need?</h3>
                <p className="mt-2 opacity-90">Ask for a free in-person quote and we’ll help you choose.</p>
                <a
                  href="#quote"
                  className="mt-5 inline-flex w-fit items-center gap-2 rounded-xl bg-primary-foreground px-5 py-3 font-semibold text-primary transition-opacity hover:opacity-90"
                >
                  Request a Free Quote <ArrowRight aria-hidden className="size-4" />
                </a>
              </li>
            </ul>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" aria-labelledby="how-title" className="bg-warm py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading id="how-title" eyebrow="What to expect" title="Booking is simple, and nothing is final until we talk">
              No sign-up, no surprises. Here’s how a request works.
            </SectionHeading>
            <ol className="mt-12 grid gap-5 md:grid-cols-3">
              {[
                {
                  icon: Sparkles,
                  title: "See your price",
                  body: "Choose your service, home size and town. Your estimate updates as you go, add-ons included.",
                },
                {
                  icon: MessageSquare,
                  title: "Send your request",
                  body: "Tell us how to reach you and your ZIP code. Add a preferred date and arrival window if you like.",
                },
                {
                  icon: CalendarCheck,
                  title: "We confirm with you",
                  body: "We contact you to confirm the details. Nothing is booked until you’ve agreed.",
                },
              ].map((step, i) => (
                <li key={step.title} className="rounded-2xl border border-border bg-card p-6">
                  <div className="flex items-center gap-3">
                    <span className="font-heading text-3xl font-semibold text-primary/40">0{i + 1}</span>
                    <step.icon aria-hidden className="size-5 text-primary" />
                  </div>
                  <h3 className="mt-4 text-xl font-semibold">{step.title}</h3>
                  <p className="mt-2 text-muted-foreground">{step.body}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <div className="flex gap-4 rounded-2xl border border-border bg-card p-6">
                <Clock aria-hidden className="mt-1 size-5 shrink-0 text-primary" />
                <div>
                  <h3 className="font-semibold">Arrival windows</h3>
                  <ul className="mt-2 space-y-1 text-muted-foreground">
                    {ARRIVAL_WINDOWS.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="flex gap-4 rounded-2xl border border-border bg-card p-6">
                <ShieldCheck aria-hidden className="mt-1 size-5 shrink-0 text-primary" />
                <div>
                  <h3 className="font-semibold">No surprise charges</h3>
                  <p className="mt-2 text-muted-foreground">
                    Prices are for homes in a moderate state of dirtiness. If yours needs more, any extra charge is{" "}
                    <strong className="text-foreground">always discussed with you first</strong>, and you decide whether to accept it.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PRICING DETAILS */}
        <section id="pricing" aria-labelledby="pricing-title" className="py-16 sm:py-24">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
            <div>
              <SectionHeading id="pricing-title" eyebrow="Pricing" title="Clear prices for the extras, too">
                Your base price depends on the service, the size of your home and your town. The estimator works it out for you, and these
                add-ons are priced the same everywhere.
              </SectionHeading>
              <a href="#estimate" className={cn(secondaryButtonClass, "mt-8")}>
                Get my estimate
              </a>
            </div>
            <div className="rounded-2xl border border-border bg-card p-2 sm:p-4">
              <table className="w-full text-left">
                <caption className="sr-only">Add-on prices</caption>
                <thead>
                  <tr className="text-sm text-muted-foreground">
                    <th scope="col" className="px-4 py-3 font-medium">Add-on</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr>
                    <th scope="row" className="px-4 py-3 font-normal">Each extra bathroom beyond your home size</th>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">+{money(EXTRA_BATH)}</td>
                  </tr>
                  {EXTRAS.map((x) => (
                    <tr key={x.name}>
                      <th scope="row" className="px-4 py-3 font-normal">
                        {x.name}
                        {x.name === "Baseboard detail" && (
                          <span className="block text-sm text-muted-foreground">Included with deep cleaning</span>
                        )}
                      </th>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums">{money(x.price)}</td>
                    </tr>
                  ))}
                  <tr>
                    <th scope="row" className="px-4 py-3 font-normal">Laundry, wash and dry</th>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">{money(LAUNDRY_LOAD)} / load</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* SERVICE AREAS */}
        <section id="areas" aria-labelledby="areas-title" className="bg-secondary/60 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading id="areas-title" eyebrow="Service areas" title={`Proudly cleaning homes in ${TOWNS.length} towns`}>
              Don’t see yours? Send a quote request with your ZIP code and we’ll confirm.
            </SectionHeading>
            <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:grid-cols-5">
              {TOWNS.map((t) => (
                <li key={t.name} className="flex items-center gap-2">
                  <MapPin aria-hidden className="size-4 shrink-0 text-primary" />
                  {t.name}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" aria-labelledby="faq-title" className="py-16 sm:py-24">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <SectionHeading id="faq-title" eyebrow="FAQ" title="Good questions, straight answers" />
            <div className="divide-y divide-border border-y border-border">
              {FAQS.map((f) => (
                <details key={f.q} className="group py-2">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-3 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <ChevronDown aria-hidden className="size-5 shrink-0 text-primary transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="pb-4 text-muted-foreground">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* QUOTE */}
        <section id="quote" aria-labelledby="quote-title" className="scroll-mt-16 bg-primary py-16 text-primary-foreground sm:py-24">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
            <div>
              <p className="text-sm font-semibold tracking-wide uppercase opacity-80">Free quote</p>
              <h2 id="quote-title" className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                Request a Free Quote
              </h2>
              <p className="mt-4 text-lg opacity-90">
                Tell us a little about your home. We’ll contact you to confirm your price and schedule. Nothing is booked until you agree.
              </p>
              {(SITE.phone || SITE.email) && (
                <ul className="mt-8 space-y-3 text-lg">
                  {SITE.phone && (
                    <li>
                      <a href={telHref} className="inline-flex items-center gap-3 font-semibold underline-offset-4 hover:underline">
                        <Phone aria-hidden className="size-5" /> {SITE.phone}
                      </a>
                    </li>
                  )}
                  {SITE.email && (
                    <li>
                      <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-3 font-semibold underline-offset-4 hover:underline">
                        <Mail aria-hidden className="size-5" /> {SITE.email}
                      </a>
                    </li>
                  )}
                </ul>
              )}
            </div>
            <div className="rounded-3xl bg-card p-5 text-card-foreground shadow-xl sm:p-8">
              <QuoteForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-background pb-28 sm:pb-0">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Wordmark />
            <p className="mt-3 max-w-sm text-muted-foreground">
              Standard, recurring, deep, move-in/move-out and commercial cleaning with up-front estimates.
            </p>
            <a href="#quote" className={cn(primaryButtonClass, "mt-5 px-4 py-2.5 text-sm")}>
              Request a Free Quote
            </a>
          </div>
          <nav aria-label="Footer">
            <h2 className="text-sm font-semibold font-sans">Explore</h2>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="hover:text-foreground">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="text-sm font-semibold font-sans">Contact</h2>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              {SITE.phone && (
                <li>
                  <a href={telHref} className="hover:text-foreground">{SITE.phone}</a>
                </li>
              )}
              {SITE.email && (
                <li>
                  <a href={`mailto:${SITE.email}`} className="hover:text-foreground">{SITE.email}</a>
                </li>
              )}
              <li>
                <a href="#quote" className="hover:text-foreground">Quote request form</a>
              </li>
              <li>
                <a href="#areas" className="hover:text-foreground">Towns we serve</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border">
          <p className="mx-auto max-w-6xl px-4 py-6 text-sm text-muted-foreground sm:px-6">
            © {new Date().getFullYear()} {SITE.name}
          </p>
        </div>
      </footer>

      <MobileCta />
    </QuoteProvider>
  )
}
