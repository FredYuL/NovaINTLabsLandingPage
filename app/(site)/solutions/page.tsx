import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { CTASection } from "@/components/cta-section"
import { solutions } from "@/lib/data"
import styles from "../studio-pages.module.css"

export const metadata = {
  title: "Services | NOVAINT Labs",
  description:
    "Compare typical project timelines and deliverables for product engineering, applied AI and cloud infrastructure.",
}

const approach: Record<string, string> = {
  "Product Engineering":
    "We map the first release with you, prototype the main user journey and build the web or mobile app. Each demo helps us decide what to change before launch.",
  "Applied AI & Data Systems":
    "We build tools that search internal records and sort incoming requests. We test the results against examples from your team and limit access to sensitive data.",
  "Infrastructure & Reliability":
    "We trace slow requests, review cloud costs and check how your team ships code. Then we tune the services under load and automate deployments.",
}

export default function SolutionsPage() {
  return (
    <>
      <div className={styles.page}>
        <header className={styles.lead}>
          <h1>
            Services<span>.</span>
          </h1>
          <p>
            Bring us a product idea, a backlog of support tickets or a system
            that slows down on busy days.
          </p>
        </header>
        {solutions.map((service, index) => (
          <section className={styles.row} key={service.title}>
            <span aria-hidden="true" className={styles.number}>
              0{index + 1}
            </span>
            <div>
              <h2>{service.title}</h2>
              <p className={styles.audience}>For {service.for}</p>
            </div>
            <div>
              <p>{approach[service.title] ?? service.description}</p>
              <Link
                className={styles.link}
                href={`/contact?service=${encodeURIComponent(service.title)}`}
              >
                Discuss a project <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <div className={styles.spec}>
              <p className={styles.label}>Typical scope</p>
              <ul>
                {service.deliverables.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className={styles.duration}>
                {service.timeline.replace("-", "–")}
              </p>
            </div>
          </section>
        ))}
      </div>
      <CTASection />
    </>
  )
}
