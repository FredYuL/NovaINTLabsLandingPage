import Link from "next/link"
import { Button } from "@/components/ui/button"

export function CTASection() {
  return (
    <section className="border-t border-border bg-background py-24 md:py-32">
      <div className="container flex flex-col items-center text-center">
        <h2 className="max-w-[800px] text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
          Ready to build something <span className="text-primary">extraordinary</span>?
        </h2>
        <p className="mt-6 max-w-[600px] text-muted-foreground md:text-lg">
          Let's discuss your engineering challenges and how we can help you scale.
        </p>
        <div className="mt-8">
          <Link href="/contact">
            <Button size="lg" className="h-12 px-8 text-base">
              Get in Touch
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}

