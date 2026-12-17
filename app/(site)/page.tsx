import { Portfolio } from "@/components/terminal/portfolio"
import "./studio.css"
import "./program.css"

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "NOVAINT Labs LLC",
    url: "https://novaintlabs.com",
    logo: "https://novaintlabs.com/icon.svg",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: "contact@novaintlabs.com",
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Portfolio />
    </>
  )
}
