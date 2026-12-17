"use client"

import { useState } from "react"
import { caseStudies } from "@/lib/data"
import { WorkList } from "@/components/work-list"

const tools = Array.from(
  new Set(caseStudies.flatMap((study) => study.techStack))
).sort()

export function WorkExplorer() {
  const [tool, setTool] = useState("")
  const studies = caseStudies.filter(
    (study) => !tool || study.techStack.includes(tool)
  )
  return (
    <>
      <div className="mb-7 flex flex-wrap items-center gap-5">
        <select
          aria-label="Filter projects by technology"
          className="h-11 rounded-lg border bg-card px-4 text-sm"
          value={tool}
          onChange={(event) => setTool(event.target.value)}
        >
          <option value="">All technologies</option>
          {tools.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
        <span role="status" className="micro">
          {studies.length} {studies.length === 1 ? "project" : "projects"}
        </span>
        {tool && (
          <button
            className="text-sm underline underline-offset-4"
            onClick={() => setTool("")}
          >
            Clear filter
          </button>
        )}
      </div>
      <WorkList studies={studies} />
    </>
  )
}
