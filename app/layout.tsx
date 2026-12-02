import type { Metadata, Viewport } from "next"
import { Fraunces, Geist_Mono, Inter } from "next/font/google"

import "./globals.css"
import { SITE } from "@/lib/site"
import { cn } from "@/lib/utils"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-display" })
const fontMono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" })

const title = "CleanHaus Home Services | House Cleaning with Up-Front Pricing"
const description =
  "Standard, deep, recurring, move-in/move-out and commercial cleaning in Summit, Westfield, Montclair, Short Hills and nearby towns. Generate a free online quote in seconds and request a free walkthrough."

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE.name,
    title,
    description,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title, description },
}

export const viewport: Viewport = {
  themeColor: "#fbf9f5",
  colorScheme: "light",
  viewportFit: "cover",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={cn("antialiased font-sans", inter.variable, fraunces.variable, fontMono.variable)}
    >
      <body>
        {children}
      </body>
    </html>
  )
}
