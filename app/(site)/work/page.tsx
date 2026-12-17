import { WorkExplorer } from "@/components/work-explorer"
import { CTASection } from "@/components/cta-section"
import styles from "../studio-pages.module.css"

export const metadata = { title: "Work | NOVAINT Labs" }

export default function WorkPage() {
  return (
    <>
      <section className={styles.page}>
        <header className={styles.lead}>
          <h1>
            Work<span>.</span>
          </h1>
          <p>
            From a wearable reading to a winning bid, follow the engineering
            behind each interaction.
          </p>
        </header>
        <WorkExplorer />
      </section>
      <CTASection />
    </>
  )
}
