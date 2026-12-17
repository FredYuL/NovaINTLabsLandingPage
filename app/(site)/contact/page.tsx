import { ContactForm } from "@/components/contact-form"
import { directions, sample } from "@/components/approach/directions"
import { inbox } from "@/lib/contact"

export const metadata = { title: "Start a project | NOVAINT Labs" }

export default function ContactPage({
  searchParams,
}: {
  searchParams: {
    service?: string
    prototype?: string | string[]
    variant?: string | string[]
  }
}) {
  const direction = directions.find(
    (_, i) => searchParams.prototype === String(i)
  )
  const { variant } = searchParams
  let example
  if (direction && (variant === "0" || variant === "1" || variant === "2")) {
    const { status, output } = sample(direction, Number(variant))
    example = {
      name: direction.name,
      text: `${direction.name} example\n${direction.purpose}\n\nSample result (${status})\n${output}`,
    }
  }

  return (
    <div className="shell block-section grid gap-12 lg:grid-cols-2">
      <div>
        <div className="eyebrow">Contact</div>
        <h1 className="mb-6 mt-8 text-5xl tracking-tighter lg:text-7xl">
          Start a <em>project.</em>
        </h1>
        <p className="mb-6 max-w-sm text-lg leading-relaxed text-muted-foreground">
          What are you building? Tell us about your goals, timeline and
          technical challenges.
        </p>
        <a className="action" href={`mailto:${inbox}`}>
          {inbox} ↗
        </a>
      </div>
      <ContactForm
        service={searchParams.service}
        example={example}
        online={Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_FROM)}
      />
    </div>
  )
}
