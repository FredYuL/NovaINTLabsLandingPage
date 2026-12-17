"use client"

import Link from "next/link"
import { novaPath } from "@/lib/brand"
import { usePathname } from "next/navigation"
import { ThemeToggle } from "@/components/theme-toggle"
import { ArrowUpRight, Menu, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"

const links = [
  ["Work", "/work"],
  ["Services", "/solutions"],
  ["Studio", "/about"],
]

export function Navbar() {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(() => setOpen(false), [path])

  return (
    <header
      className="mast"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false)
          toggle.current?.focus()
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <div className="shell flex items-center justify-between">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          <svg width="36" height="36" viewBox="0 0 16 16" aria-hidden="true">
            <path d={novaPath} fill="currentColor" />
          </svg>
          NOVAINT <span>Labs</span>
        </Link>
        <div className="order-last flex items-center gap-3 md:gap-5">
          <ThemeToggle />
          <Link
            className="pill small"
            href="/contact"
            onClick={() => setOpen(false)}
          >
            Start a project <ArrowUpRight size={16} />
          </Link>
          <button
            ref={toggle}
            className="p-2 md:hidden"
            aria-label="Toggle navigation"
            aria-controls="navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <nav id="navigation" className={open ? "expanded" : ""}>
          {links.map(([title, href]) => (
            <Link
              key={href}
              href={href}
              aria-current={
                path === href || path.startsWith(href + "/")
                  ? "page"
                  : undefined
              }
              onClick={() => setOpen(false)}
            >
              {title}
            </Link>
          ))}
          <Link
            className="md:hidden"
            href="/contact"
            onClick={() => setOpen(false)}
          >
            Contact
          </Link>
        </nav>
      </div>
    </header>
  )
}
