"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight } from "lucide-react"
import { caseStudies } from "@/lib/data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export function CaseStudiesPreview() {
  return (
    <section className="container py-24">
      <div className="mb-12 flex items-end justify-between">
         <div>
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Selected Work.</h2>
            <p className="mt-4 text-muted-foreground">Recent engineering challenges we've solved.</p>
         </div>
         <Link href="/work" className="hidden text-sm font-medium hover:underline md:block">
            View all work
         </Link>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        {caseStudies.slice(0, 3).map((study, i) => (
          <Link key={study.slug} href={`/work/${study.slug}`}>
            <motion.div
              whileHover={{ y: -5 }}
              className="h-full"
            >
              <Card className="h-full overflow-hidden border-border/50 bg-card transition-all hover:border-primary/50 hover:shadow-lg">
                <CardHeader className="border-b border-border/50 bg-muted/20 pb-4">
                  <div className="mb-2 flex flex-wrap gap-2">
                     {study.techStack.slice(0, 2).map(stack => (
                        <Badge key={stack} variant="secondary" className="text-[10px]">{stack}</Badge>
                     ))}
                  </div>
                  <CardTitle className="text-xl">{study.title}</CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <p className="mb-4 text-sm text-muted-foreground">
                    {study.oneLiner}
                  </p>
                  <ul className="mb-4 space-y-2 text-xs text-muted-foreground/80">
                     {study.results.map((result, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                           <div className="h-1 w-1 rounded-full bg-primary" />
                           {result}
                        </li>
                     ))}
                  </ul>
                  <div className="flex items-center gap-2 text-sm font-medium text-primary">
                    Read Case Study <ArrowRight className="h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </Link>
        ))}
      </div>
      
      <div className="mt-8 text-center md:hidden">
         <Link href="/work" className="text-sm font-medium hover:underline">
            View all work
         </Link>
      </div>
    </section>
  )
}

