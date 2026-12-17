import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { CTASection } from "@/components/cta-section"
import styles from "../studio-pages.module.css"

export const metadata = {
  title: "Studio | NOVAINT Labs",
  description:
    "How the engineers and product designers at NOVAINT Labs work with your team, from the first prototype through handover.",
}

const process = [
  [
    "Discovery",
    "We walk through your current workflow with the people who use it. Together we identify the slowest steps, the exceptions and the work worth automating.",
  ],
  [
    "Architecture",
    "We agree on what needs to stay fast as usage grows. We sketch the simplest system that meets those needs and explain the trade-offs.",
  ],
  [
    "Build",
    "Each week we show you working software. We test the changes, review what broke and decide together what to tackle next.",
  ],
  [
    "Handover",
    "We document the system and train your team to deploy changes and diagnose problems. Your engineers should be able to run it on their own.",
  ],
]

export default function AboutPage() {
  return (
    <>
      <div className={styles.page}>
        <header className={styles.lead}>
          <h1>
            The studio<span>.</span>
          </h1>
          <p>
            NOVAINT Labs brings principal engineers and product designers
            together to build software with the teams who run it.
          </p>
        </header>
        <section className={styles.example}>
          <h2>What happens when two buyers bid at the same instant?</h2>
          <div>
            <p>
              On a live auction platform, two simultaneous purchases could leave
              two buyers with a claim to the same item. We changed how the
              engine records bids so that only one sale can go through.
            </p>
            <Link className={styles.link} href="/work/realtime-marketplace">
              Read the auction case study{" "}
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </section>
        <section className={styles.process}>
          <h2>How we work</h2>
          <ol>
            {process.map(([name, description], index) => (
              <li key={name}>
                <span className={styles.number} aria-hidden="true">
                  0{index + 1}
                </span>
                <h3>{name}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
      <CTASection />
    </>
  )
}
