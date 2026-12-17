import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Play } from "lucide-react"
import { caseStudies } from "@/lib/data"
import { CTASection } from "@/components/cta-section"
import styles from "../../studio-pages.module.css"

export function generateStaticParams() {
  return caseStudies.map(({ slug }) => ({ slug }))
}

type Props = { params: { slug: string } }

export function generateMetadata({ params }: Props) {
  const study = caseStudies.find((s) => s.slug === params.slug)
  if (study)
    return {
      title: study.title + " | NOVAINT Labs",
      description: study.description,
    }
}

export default function CaseStudyPage({ params }: Props) {
  const study = caseStudies.find((s) => s.slug === params.slug)
  if (!study) notFound()

  return (
    <>
      <article className={styles.page}>
        <Link href="/work" className={styles.link}>
          <ArrowLeft size={17} /> All projects
        </Link>
        <header className={styles.lead}>
          <h1 style={{ fontSize: "clamp(46px, 6.1vw, 104px)", lineHeight: 1 }}>
            {study.title}
            <span>.</span>
          </h1>
          <div>
            <p>{study.oneLiner}</p>
            <Link
              className={styles.link}
              href={`/#demo-${study.slug}`}
              scroll={false}
            >
              <Play size={15} fill="currentColor" />
              Play the demo
            </Link>
          </div>
        </header>
        <section className={styles.example}>
          <div>
            <h2>The challenge</h2>
            <p className="mt-5 max-w-xl">{study.challenge}</p>
          </div>
          <div>
            <h2>The solution</h2>
            <p className="mt-5">{study.solution}</p>
          </div>
        </section>
        <section className={styles.process}>
          <h2>Architecture</h2>
          <ol>
            {study.architecture.map(({ name, value }, i) => (
              <li key={name}>
                <span className={styles.number}>0{i + 1}</span>
                <h3>{name}</h3>
                <p>{value}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className={styles.example}>
          <div>
            <h2>Results</h2>
            <ul className="mt-5 space-y-2">
              {study.results.map((result) => (
                <li key={result}>{result}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Tech stack</h2>
            <p className="mt-5">{study.techStack.join(" · ")}</p>
          </div>
        </section>
      </article>
      <CTASection />
    </>
  )
}
