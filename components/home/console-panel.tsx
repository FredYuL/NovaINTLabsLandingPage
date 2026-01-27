"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

const lines = [
  "> boot: novaint-runtime v0.9",
  "> init: secure-by-design",
  "> load: product systems",
  "> status: ready",
]

export function ConsolePanel() {
  const [currentLines, setCurrentLines] = useState<string[]>([])

  useEffect(() => {
    let timeoutIds: NodeJS.Timeout[] = []
    
    // Reset lines
    setCurrentLines([])

    lines.forEach((line, index) => {
      const id = setTimeout(() => {
        setCurrentLines((prev) => [...prev, line])
      }, index * 800 + 500) // Staggered delay
      timeoutIds.push(id)
    })

    return () => timeoutIds.forEach((id) => clearTimeout(id))
  }, [])

  return (
    <div className="relative h-full min-h-[300px] w-full overflow-hidden rounded-lg border border-border bg-card/50 p-6 font-mono text-xs backdrop-blur-sm md:text-sm">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between border-b border-border pb-2 opacity-50">
        <div className="flex gap-2">
          <div className="h-2 w-2 rounded-full bg-red-500/50" />
          <div className="h-2 w-2 rounded-full bg-yellow-500/50" />
          <div className="h-2 w-2 rounded-full bg-green-500/50" />
        </div>
        <div className="text-[10px] uppercase tracking-widest">System Monitor</div>
      </div>

      {/* Content */}
      <div className="flex flex-col gap-2">
        {currentLines.map((line, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="text-green-500/90"
          >
            {line}
          </motion.div>
        ))}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: lines.length * 0.8 + 0.5 }}
          className="flex items-center gap-2"
        >
          <span className="text-primary">&gt;</span>
          <span className="h-4 w-2 animate-caret-blink bg-primary" />
        </motion.div>
      </div>

      {/* Background Grid Effect inside terminal */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px]" />
    </div>
  )
}

