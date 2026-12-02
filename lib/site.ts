// ====== BUSINESS INFO: fill these in before launch ======
// Anything left empty is hidden on the site and left out of the structured data.
// Only enter details that are confirmed and accurate.
type SiteConfig = Record<
  "name" | "url" | "phone" | "email" | "whatsapp" | "quoteEndpoint" | "bookingUrl",
  string
>

export const SITE: SiteConfig = {
  name: "CleanHaus Home Services",
  url: "https://cleanhaushomeservices.com",

  /** Display format, e.g. "(732) 555-1234". Enables tap-to-call links. */
  phone: "",
  /** Inbox that receives quote requests (also shown in the footer). */
  email: "contact@cleanhaushomeservices.com",
  /** Country code + number, digits only, e.g. "17325551234". */
  whatsapp: "",

  /**
   * Form endpoint that accepts a JSON POST and returns a 2xx status on success
   * (e.g. a Formspree form URL: "https://formspree.io/f/xxxxxxx").
   * When set, the quote form sends here and only shows "sent" after a 2xx reply.
   */
  quoteEndpoint: "",

  /** Optional Calendly / Google Calendar booking link, offered after a request is sent. */
  bookingUrl: "",
}

/** Digits-only phone for tel: links. */
export const telHref = SITE.phone
  ? `tel:+${SITE.phone.replace(/\D/g, "").replace(/^(?=\d{10}$)/, "1")}`
  : ""

export const NAV = [
  { href: "#services", label: "Services" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#pricing", label: "Pricing" },
  { href: "#areas", label: "Service areas" },
  { href: "#faq", label: "FAQ" },
]
