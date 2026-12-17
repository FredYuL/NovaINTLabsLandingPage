import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

export function CTASection() {
  return (
    <section className="closing border-t py-24 text-center md:py-32">
      <h2>
        Have a project <em>in mind?</em>
      </h2>
      <Link href="/contact" className="pill primary">
        Let’s talk <ArrowUpRight size={18} />
      </Link>
    </section>
  )
}
