// Pricing data and logic carried over unchanged from the original
// "Your price in 10 seconds" estimator. Change prices here only.

export type ServiceKey = "std" | "rec" | "deep" | "move" | "com"

export type Tier = {
  name: string
  label: string
  /** Prices by column: [weekly, every 2 weeks, monthly, deep, move-in/out] */
  prices: [number, number, number, number, number]
  /** 1 = price shown with "+" (final price confirmed with the customer) */
  open: [number, number, number, number, number]
}

export const TIERS: Tier[] = [
  { name: "1–2 bedrooms / 1 bath", label: "Apartment or studio", prices: [140, 160, 180, 270, 270], open: [0, 0, 0, 0, 0] },
  { name: "2–3 bedrooms / 1.5–2 baths", label: "Medium home", prices: [190, 210, 240, 350, 340], open: [0, 0, 0, 0, 0] },
  { name: "3–4 bedrooms / 2–2.5 baths", label: "Standard home", prices: [240, 260, 290, 430, 450], open: [0, 0, 0, 0, 0] },
  { name: "4–5 bedrooms / 3–3.5 baths", label: "Large home", prices: [320, 350, 400, 600, 600], open: [0, 0, 0, 1, 1] },
  { name: "5+ bedrooms / 4+ baths", label: "Luxury property", prices: [420, 470, 535, 725, 775], open: [1, 1, 1, 1, 1] },
]

export type Service = {
  key: ServiceKey
  name: string
  short: string
  description: string
  includes: string[]
  tag?: string
}

export const SERVICES: Service[] = [
  {
    key: "std",
    name: "Standard Cleaning",
    short: "Standard",
    description: "A one-time clean, top to bottom.",
    includes: [
      "Floors vacuumed and mopped",
      "Kitchen and surfaces wiped",
      "Bathrooms disinfected",
      "Surfaces and decor dusted",
      "Mirrors and glass cleaned",
      "Trash removed",
    ],
  },
  {
    key: "rec",
    name: "Recurring Cleaning",
    short: "Recurring",
    description: "Every week, every 2 weeks or every month.",
    tag: "Best value",
    includes: [
      "Everything in a standard cleaning",
      "Lowest price per visit",
      "No long-term contract",
    ],
  },
  {
    key: "deep",
    name: "Deep Cleaning",
    short: "Deep",
    description: "Our most detailed clean.",
    includes: [
      "Everything in a standard cleaning",
      "Baseboards included",
      "Built-up dirt and fine details",
    ],
  },
  {
    key: "move",
    name: "Move-In / Move-Out Cleaning",
    short: "Move-in / out",
    description: "For moving into or out of a home.",
    includes: [
      "Empty home, top to bottom",
      "Thorough kitchen and bathroom cleaning",
    ],
  },
  {
    key: "com",
    name: "Commercial Cleaning",
    short: "Commercial",
    description: "Offices and business spaces.",
    includes: [
      "Floors, surfaces and break areas",
      "Bathrooms disinfected and restocked",
      "Custom quote after a free walkthrough",
    ],
  },
]

export const FREQUENCIES = ["Weekly", "Every 2 weeks", "Monthly"] as const

export const EXTRAS: { name: string; price: number }[] = [
  { name: "Inside the oven", price: 50 },
  { name: "Inside the refrigerator", price: 40 },
  { name: "Interior windows", price: 60 },
  { name: "Inside kitchen cabinets", price: 70 },
  { name: "Baseboard detail", price: 45 },
]
/** Index of the baseboard add-on, which is included free with deep cleaning. */
export const BASEBOARD_EXTRA = 4

export const ARRIVAL_WINDOWS = [
  "Morning 8–11 AM",
  "Afternoon 12–4 PM",
  "Flexible 8 AM–4 PM",
] as const

export const EXTRA_BATH = 30
export const LAUNDRY_LOAD = 25
const MINIMUM = 120

const TOWN_GROUPS: { multiplier: number; towns: string[] }[] = [
  {
    multiplier: 1.19,
    towns: ["Berkeley Heights", "Chatham", "Convent Station", "Fanwood", "Livingston", "Millburn", "Morris Township", "Mountainside", "North Caldwell", "Short Hills", "Summit", "Warren", "Westfield"],
  },
  { multiplier: 1.1, towns: ["Madison", "Maplewood", "Scotch Plains", "Watchung"] },
  {
    multiplier: 1.05,
    towns: ["Cedar Grove", "Cranford", "East Hanover", "Florham Park", "Hanover", "Montclair", "Morris Plains", "New Providence", "Roseland", "Springfield", "Verona", "West Caldwell", "Whippany"],
  },
]

export const TOWNS: { name: string; multiplier: number }[] = TOWN_GROUPS.flatMap((g) =>
  g.towns.map((name) => ({ name, multiplier: g.multiplier }))
).sort((a, b) => a.name.localeCompare(b.name))

export const OTHER_TOWN = "other"

export type EstimateInput = {
  service: ServiceKey
  frequency: number // index into FREQUENCIES
  tier: number // index into TIERS
  town: string // town name, OTHER_TOWN, or ""
  extraBaths: number
  extras: number[] // indexes into EXTRAS
  laundryLoads: number
}

export type Estimate =
  | { kind: "quote" } // commercial: priced after a free walkthrough
  | { kind: "price"; lines: [string, number][]; total: number; openEnded: boolean }

export const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US")

export function formatTotal(e: Extract<Estimate, { kind: "price" }>) {
  return money(e.total) + (e.openEnded ? "+" : "")
}

export function estimate(input: EstimateInput): Estimate {
  if (input.service === "com") return { kind: "quote" }

  const tier = TIERS[input.tier]
  const k = input.service
  let base: number
  let open: number
  if (k === "std") {
    // Standard one-time = every-2-weeks price × 1.5
    base = Math.round(tier.prices[1] * 1.5)
    open = tier.open[1]
  } else {
    const idx = k === "rec" ? input.frequency : k === "deep" ? 3 : 4
    base = tier.prices[idx]
    open = tier.open[idx]
  }

  const svc = SERVICES.find((s) => s.key === k)!
  const lines: [string, number][] = [
    [svc.name + (k === "rec" ? " · " + FREQUENCIES[input.frequency] : "") + " · " + tier.name, base],
  ]
  let total = base

  if (input.extraBaths) {
    lines.push(["Extra bathrooms ×" + input.extraBaths, input.extraBaths * EXTRA_BATH])
    total += input.extraBaths * EXTRA_BATH
  }

  const town = TOWNS.find((t) => t.name === input.town)
  if (town) {
    const adj = Math.round(total * (town.multiplier - 1))
    if (adj > 0) {
      lines[0][1] += adj
      total += adj
    }
  }

  for (const i of input.extras) {
    if (k === "deep" && i === BASEBOARD_EXTRA) continue
    lines.push([EXTRAS[i].name, EXTRAS[i].price])
    total += EXTRAS[i].price
  }

  if (input.laundryLoads) {
    lines.push(["Laundry ×" + input.laundryLoads, input.laundryLoads * LAUNDRY_LOAD])
    total += input.laundryLoads * LAUNDRY_LOAD
  }

  return { kind: "price", lines, total: Math.max(total, MINIMUM), openEnded: !!open }
}
