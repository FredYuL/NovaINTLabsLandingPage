"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { Shield, Zap, Layout, Terminal, Database, LineChart } from "lucide-react"

const features = [
  {
    title: "Low Latency",
    description: "Optimized for millisecond response times globally.",
    icon: Zap,
    tag: "Performance",
    colSpan: "md:col-span-2",
  },
  {
    title: "Secure Core",
    description: "Enterprise-grade encryption and auth patterns.",
    icon: Shield,
    tag: "Security",
    colSpan: "md:col-span-1",
  },
  {
    title: "Clean UI/UX",
    description: "Interfaces that feel natural and responsive.",
    icon: Layout,
    tag: "Design",
    colSpan: "md:col-span-1",
  },
  {
    title: "DevOps Ready",
    description: "CI/CD pipelines and infrastructure code included.",
    icon: Terminal,
    tag: "Infrastructure",
    colSpan: "md:col-span-2",
  },
  {
    title: "Data Integrity",
    description: "ACID compliant storage solutions.",
    icon: Database,
    tag: "Data",
    colSpan: "md:col-span-1",
  },
  {
    title: "Observability",
    description: "Real-time metrics and tracing built-in.",
    icon: LineChart,
    tag: "Monitoring",
    colSpan: "md:col-span-2",
  },
]

export function BentoGrid() {
  return (
    <section className="container py-24">
      <div className="mb-12">
        <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Technical Excellence.</h2>
        <p className="mt-4 text-muted-foreground">Every project is built on a foundation of best practices.</p>
      </div>
      
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-8">
        {features.map((feature, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className={cn(
              "group relative overflow-hidden rounded-xl border border-border bg-card p-6 transition-colors hover:bg-muted/50",
              feature.colSpan
            )}
          >
            <div className="relative z-10 flex flex-col gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <feature.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-semibold leading-none tracking-tight">{feature.title}</h3>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground">
                    {feature.tag}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            </div>
            
            {/* Hover Glow */}
            <div className="absolute inset-0 z-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          </motion.div>
        ))}
      </div>
    </section>
  )
}

