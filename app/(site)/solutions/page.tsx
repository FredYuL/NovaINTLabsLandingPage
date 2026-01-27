import { solutions } from "@/lib/data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Check } from "lucide-react"
import { CTASection } from "@/components/cta-section"

export default function SolutionsPage() {
  return (
    <div className="flex flex-col">
       <section className="container py-24">
        <div className="mb-16 max-w-[800px]">
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">Solutions.</h1>
          <p className="mt-4 text-xl text-muted-foreground">
            Specialized engineering services for high-growth technical challenges.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
            {solutions.map((solution, i) => (
                <Card key={i} className="flex flex-col bg-card/50 backdrop-blur-sm">
                    <CardHeader>
                        <CardTitle className="text-2xl">{solution.title}</CardTitle>
                        <CardDescription className="text-base mt-2">{solution.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-1 flex-col gap-6">
                        <p className="text-sm text-muted-foreground">{solution.details}</p>
                        
                        <div className="space-y-4">
                            <div>
                                <h4 className="text-xs font-bold uppercase text-muted-foreground mb-2">Who it's for</h4>
                                <p className="text-sm font-medium">{solution.for}</p>
                            </div>
                            <div>
                                <h4 className="text-xs font-bold uppercase text-muted-foreground mb-2">Timeline</h4>
                                <p className="text-sm font-medium">{solution.timeline}</p>
                            </div>
                            <div>
                                <h4 className="text-xs font-bold uppercase text-muted-foreground mb-2">Deliverables</h4>
                                <ul className="space-y-2">
                                    {solution.deliverables.map(d => (
                                        <li key={d} className="flex items-center gap-2 text-sm">
                                            <Check className="h-4 w-4 text-primary" /> {d}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
       </section>
       <CTASection />
    </div>
  )
}

