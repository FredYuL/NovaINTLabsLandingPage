import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const items = [
  {
    id: "item-1",
    title: "1. Systems that scale",
    content: "We design architectures that handle growth gracefully. From database sharding to microservices decomposition, we prepare you for day 1000.",
  },
  {
    id: "item-2",
    title: "2. Reliability by default",
    content: "Error handling, logging, and observability are not afterthoughts. We bake resilience into every layer of the application stack.",
  },
  {
    id: "item-3",
    title: "3. Product-level polish",
    content: "We don't just ship code; we craft experiences. Every animation, transition, and interaction is fine-tuned for a premium feel.",
  },
  {
    id: "item-4",
    title: "4. Fast iteration, clean architecture",
    content: "We use modern tooling to move fast without breaking things. Type safety and automated testing ensure confidence in every deploy.",
  },
]

export function ValueProps() {
  return (
    <section className="container py-24 md:py-32">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-24">
        <div>
          <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
            Why leading companies <br /> choose NOVAINT.
          </h2>
          <p className="mt-6 text-muted-foreground md:text-lg">
            We bridge the gap between complex engineering challenges and elegant product solutions. No bloat, just impact.
          </p>
        </div>
        <div>
          <Accordion type="single" collapsible className="w-full">
            {items.map((item) => (
              <AccordionItem key={item.id} value={item.id}>
                <AccordionTrigger className="text-lg font-medium">{item.title}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {item.content}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}

