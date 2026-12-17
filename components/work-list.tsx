import { caseStudies } from "@/lib/data"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

export function WorkList({
  studies = caseStudies,
}: {
  studies?: typeof caseStudies
}) {
  return (
    <div className="work-list">
      {studies.map((study) => (
        <Link href={`/work/${study.slug}`} key={study.slug}>
          <span className="micro">0{caseStudies.indexOf(study) + 1}</span>
          <div>
            <h2>{study.title}</h2>
            <p>{study.oneLiner}</p>
          </div>
          <span className="hidden text-sm text-muted-foreground lg:block">
            {study.techStack.slice(0, 3).join("   /   ")}
          </span>
          <ArrowUpRight />
        </Link>
      ))}
    </div>
  )
}
