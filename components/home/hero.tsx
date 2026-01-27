import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ConsolePanel } from "@/components/home/console-panel"

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-background pt-16 md:pt-24 lg:pt-32">
      <div className="container relative z-10 grid gap-12 pb-24 lg:grid-cols-2 lg:gap-8 lg:pb-32">
        <div className="flex flex-col justify-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-7xl/none">
              Engineering <br />
              The Future.
            </h1>
            <p className="max-w-[600px] text-muted-foreground md:text-xl">
              We build premium software systems for ambitious companies. 
              Minimalist design, maximum performance, scalable architecture.
            </p>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link href="/contact">
              <Button size="lg" className="w-full sm:w-auto">
                Start Project
              </Button>
            </Link>
            <Link href="/work">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                View Work
              </Button>
            </Link>
          </div>
          
          <div className="flex items-center gap-4 text-xs text-muted-foreground/60">
            <div className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500/50" />
              Privacy-first
            </div>
            <div className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-500/50" />
              Performance-minded
            </div>
            <div className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-purple-500/50" />
              Built for scale
            </div>
          </div>
        </div>
        
        <div className="relative mx-auto w-full max-w-[500px] lg:max-w-none">
           <ConsolePanel />
           {/* Decorative blurred glow */}
           <div className="absolute -inset-1 -z-10 rounded-lg bg-gradient-to-r from-primary/10 to-accent/10 blur-2xl transition-all duration-500 group-hover:blur-3xl" />
        </div>
      </div>
      
      {/* Bottom Grid Fade */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
    </section>
  )
}

