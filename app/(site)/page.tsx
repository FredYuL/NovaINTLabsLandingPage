import { Hero } from "@/components/home/hero"
import { ValueProps } from "@/components/home/value-props"
import { BentoGrid } from "@/components/home/bento-grid"
import { ScrollStory } from "@/components/home/scroll-story"
import { CaseStudiesPreview } from "@/components/home/case-studies-preview"
import { CTASection } from "@/components/cta-section"

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "NOVAINT Labs LLC",
    url: "https://novaintlabs.com",
    logo: "https://novaintlabs.com/logo.png",
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "",
      contactType: "customer service",
      email: "contact@novaintlabs.com"
    },
    sameAs: [
      "https://twitter.com/novaintlabs",
      "https://github.com/novaintlabs"
    ]
  }

  return (
    <div className="flex flex-col">
       <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Hero />
      <ValueProps />
      <BentoGrid />
      <ScrollStory />
      <CaseStudiesPreview />
      <CTASection />
    </div>
  )
}
