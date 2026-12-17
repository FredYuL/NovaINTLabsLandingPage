import type { Metadata } from "next"

import "@fontsource-variable/inter-tight"
import "@fontsource/ibm-plex-mono/latin-500.css"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

export const metadata: Metadata = {
  title: "NOVAINT Labs | AI App Studio",
  description:
    "We build AI apps from the ground up. Try our interactive demos and see how a single idea becomes a working product.",
  metadataBase: new URL("https://novaintlabs.com"),
  openGraph: {
    title: "NOVAINT Labs",
    description: "An independent studio designing and engineering AI apps.",
    url: "https://novaintlabs.com",
    siteName: "NOVAINT Labs",
    locale: "en_US",
    type: "website",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <a className="skip" href="#main">
            Skip to content
          </a>
          <div className="relative flex min-h-screen flex-col">
            <Navbar />
            <main id="main" className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
