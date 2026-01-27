import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { caseStudies } from "@/lib/data"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CTASection } from "@/components/cta-section"

export function generateStaticParams() {
  return caseStudies.map((study) => ({
    slug: study.slug,
  }))
}

export default function CaseStudyPage({ params }: { params: { slug: string } }) {
  const study = caseStudies.find((s) => s.slug === params.slug)

  if (!study) {
    notFound()
  }

  return (
    <div className="flex flex-col">
      <section className="container py-24">
        <Link href="/work" className="mb-8 inline-flex items-center text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Work
        </Link>
        
        <div className="mb-12 max-w-[900px]">
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl">{study.title}</h1>
          <p className="mt-6 text-xl text-muted-foreground md:text-2xl">{study.oneLiner}</p>
        </div>

        <div className="grid gap-12 lg:grid-cols-3 lg:gap-24">
            <div className="lg:col-span-2 space-y-12">
                <div>
                    <h3 className="mb-4 text-xl font-bold">The Challenge</h3>
                    <p className="text-muted-foreground leading-relaxed">{study.challenge}</p>
                </div>
                <div>
                    <h3 className="mb-4 text-xl font-bold">The Solution</h3>
                    <p className="text-muted-foreground leading-relaxed">{study.solution}</p>
                </div>
                 <div>
                    <h3 className="mb-4 text-xl font-bold">Architecture</h3>
                     <div className="rounded-lg border border-border bg-card p-6">
                        <div className="grid gap-4 sm:grid-cols-2">
                            {study.architecture.map((item, i) => (
                                <div key={i} className="flex flex-col gap-1 p-3 rounded bg-muted/20">
                                    <span className="text-xs font-bold uppercase text-muted-foreground">{item.name}</span>
                                    <span className="font-mono text-sm">{item.value}</span>
                                </div>
                            ))}
                        </div>
                     </div>
                </div>
            </div>

            <div className="space-y-8">
                <div className="rounded-xl border border-border bg-card p-6">
                     <h3 className="mb-4 font-bold">Key Outcomes</h3>
                     <ul className="space-y-4">
                        {study.results.map((result, i) => (
                            <li key={i} className="flex items-start gap-3">
                                <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-green-500" />
                                <span className="text-sm">{result}</span>
                            </li>
                        ))}
                     </ul>
                </div>

                <div className="rounded-xl border border-border bg-card p-6">
                     <h3 className="mb-4 font-bold">Tech Stack</h3>
                     <div className="flex flex-wrap gap-2">
                        {study.techStack.map(stack => (
                            <Badge key={stack} variant="outline">{stack}</Badge>
                        ))}
                     </div>
                </div>
            </div>
        </div>
      </section>
      <CTASection />
    </div>
  )
}

