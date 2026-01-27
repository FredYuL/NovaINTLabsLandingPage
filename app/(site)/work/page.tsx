import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { caseStudies } from "@/lib/data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CTASection } from "@/components/cta-section"

export default function WorkPage() {
  return (
    <div className="flex flex-col">
      <section className="container py-24">
        <div className="mb-16 max-w-[800px]">
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">Our Work.</h1>
          <p className="mt-4 text-xl text-muted-foreground">
            A selection of complex systems we've architected and shipped.
          </p>
        </div>

        <div className="grid gap-8">
          {caseStudies.map((study) => (
            <Link key={study.slug} href={`/work/${study.slug}`}>
              <Card className="group overflow-hidden border-border/50 bg-card transition-all hover:border-primary/50 hover:shadow-lg">
                <div className="grid gap-8 md:grid-cols-2">
                   <div className="flex flex-col justify-center p-8">
                      <div className="mb-4 flex flex-wrap gap-2">
                        {study.techStack.map(stack => (
                            <Badge key={stack} variant="secondary" className="text-[10px]">{stack}</Badge>
                        ))}
                      </div>
                      <h2 className="mb-2 text-2xl font-bold tracking-tight md:text-3xl">{study.title}</h2>
                      <p className="mb-6 text-muted-foreground">{study.oneLiner}</p>
                      
                      <div className="flex items-center gap-2 text-sm font-medium text-primary">
                        View Case Study <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </div>
                   </div>
                   
                   {/* Abstract Visual Representation instead of Image */}
                   <div className="relative min-h-[300px] w-full overflow-hidden bg-muted/20 p-8">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
                      <div className="flex h-full flex-col justify-center gap-4 font-mono text-xs text-muted-foreground opacity-50">
                        {study.architecture.map((arch, i) => (
                            <div key={i} className="flex items-center gap-4 border-b border-border/20 pb-2">
                                <span className="w-24 font-bold">{arch.name}</span>
                                <span className="font-mono">{arch.value}</span>
                            </div>
                        ))}
                      </div>
                   </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>
      <CTASection />
    </div>
  )
}

