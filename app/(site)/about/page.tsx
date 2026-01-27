import { CTASection } from "@/components/cta-section"
import { Separator } from "@/components/ui/separator"

export default function AboutPage() {
  return (
    <div className="flex flex-col">
       <section className="container py-24">
        <div className="mb-16 max-w-[800px]">
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">About NOVAINT.</h1>
          <p className="mt-4 text-xl text-muted-foreground">
            We are a collective of principal engineers and product designers building the next generation of digital systems.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-2 lg:gap-24 mb-24">
            <div>
                <h2 className="text-2xl font-bold mb-6">Our Mission</h2>
                <p className="text-muted-foreground leading-relaxed">
                    Software has become unnecessarily complex. Our mission is to return to the fundamentals: clean code, robust architecture, and user-centric design. We believe that great software should feel invisible—it just works, instantly and reliably.
                </p>
            </div>
             <div>
                <h2 className="text-2xl font-bold mb-6">Principles</h2>
                <ul className="space-y-4">
                    {[
                        "Performance is a feature, not a fix.",
                        "Simplicity scales better than complexity.",
                        "Design for the 1000th day, not just the first.",
                        "Trust is earned through transparency.",
                        "Automation over manual toil."
                    ].map((principle, i) => (
                        <li key={i} className="flex items-start gap-3">
                             <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/5 text-xs font-mono text-primary">
                                {i + 1}
                             </span>
                             <span className="text-muted-foreground">{principle}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
        
        <Separator className="my-12" />
        
        <div>
             <h2 className="text-3xl font-bold tracking-tighter mb-12">How We Work</h2>
             <div className="grid gap-8 md:grid-cols-4">
                {[
                    { step: "01", title: "Discovery", desc: "We deep dive into your business logic and technical constraints." },
                    { step: "02", title: "Architecture", desc: "We design a system blueprint that aligns with your long-term goals." },
                    { step: "03", title: "Build", desc: "Iterative development with weekly demos and rigorous testing." },
                    { step: "04", title: "Handover", desc: "Full documentation and training to ensure your team can take over." },
                ].map((item) => (
                    <div key={item.step} className="space-y-4">
                        <div className="text-4xl font-mono font-bold text-muted-foreground/20">{item.step}</div>
                        <h3 className="text-xl font-bold">{item.title}</h3>
                        <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                ))}
             </div>
        </div>

       </section>
       <CTASection />
    </div>
  )
}

