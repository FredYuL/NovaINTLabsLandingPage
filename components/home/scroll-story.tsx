"use client"

import { useRef } from "react"
import { motion, useScroll, useTransform } from "framer-motion"

export function ScrollStory() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  })

  const opacity = useTransform(scrollYProgress, [0.2, 0.5, 0.8], [0, 1, 0])
  const scale = useTransform(scrollYProgress, [0.2, 0.5, 0.8], [0.8, 1, 0.8])

  return (
    <section ref={containerRef} className="relative h-[200vh]">
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
        <motion.div
          style={{ opacity, scale }}
          className="relative z-10 flex flex-col items-center gap-8 text-center"
        >
          <h2 className="text-4xl font-bold tracking-tighter sm:text-6xl md:text-7xl">
            Problem <span className="text-muted-foreground">→</span> Approach <span className="text-muted-foreground">→</span> Outcome
          </h2>
          <p className="max-w-[600px] text-lg text-muted-foreground md:text-xl">
            We don't believe in black boxes. Our process is transparent, collaborative, and results-driven.
          </p>
          
          <div className="grid grid-cols-3 gap-8 md:gap-16">
             <div className="flex flex-col items-center gap-2">
               <div className="text-4xl font-bold md:text-5xl">10x</div>
               <div className="text-xs uppercase tracking-widest text-muted-foreground">Velocity</div>
             </div>
             <div className="flex flex-col items-center gap-2">
               <div className="text-4xl font-bold md:text-5xl">99.9%</div>
               <div className="text-xs uppercase tracking-widest text-muted-foreground">Uptime</div>
             </div>
             <div className="flex flex-col items-center gap-2">
               <div className="text-4xl font-bold md:text-5xl">0</div>
               <div className="text-xs uppercase tracking-widest text-muted-foreground">Tech Debt</div>
             </div>
          </div>
        </motion.div>
        
        {/* Background Gradient */}
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
      </div>
    </section>
  )
}

