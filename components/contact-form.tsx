"use client"

import { useRef, useState } from "react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { solutions } from "@/lib/data"
import { inbox, projectBrief } from "@/lib/contact"
import { ArrowUpRight } from "lucide-react"

export function ContactForm({
  service,
  example,
  online,
}: {
  service?: string
  example?: { name: string; text: string }
  online: boolean
}) {
  const details = useRef<HTMLTextAreaElement>(null)
  const [hasDetails, setHasDetails] = useState(false)
  const [status, setStatus] = useState("")
  const [copied, setCopied] = useState("")
  const [fallback, setFallback] = useState(!online)
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form)) as Record<
      string,
      string
    >
    if (!data.name.trim() || !data.message.trim()) {
      setStatus("Please enter your name and project details.")
      return
    }
    if (fallback) {
      window.location.href = `mailto:${inbox}?subject=Project%20inquiry&body=${encodeURIComponent(
        projectBrief(data)
      )}`
      setStatus(
        "Send your draft in your email app. If it didn’t open, copy the brief and email it to us."
      )
      return
    }
    setStatus("Sending…")
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!response.ok || !(await response.json()).success) throw new Error()
      setStatus("sent")
    } catch {
      setFallback(true)
      setStatus(
        "We couldn’t confirm delivery. You can email us directly using the same details."
      )
    }
  }

  if (status === "sent")
    return (
      <div role="status">
        <h2>Thank you.</h2>Your inquiry was submitted.
      </div>
    )

  return (
    <form
      className="space-y-5 rounded-2xl border bg-card p-5 text-sm sm:p-8"
      onSubmit={submit}
      onChange={() => setCopied("")}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <label>
          Name
          <Input
            className="mt-2"
            name="name"
            autoComplete="name"
            required
            maxLength={100}
          />
        </label>
        <label>
          Email
          <Input
            className="mt-2"
            name="email"
            autoComplete="email"
            type="email"
            pattern=".+@.+[.].+"
            required
            maxLength={254}
          />
        </label>
      </div>
      <label className="block">
        Company (optional)
        <Input
          name="company"
          className="mt-2"
          autoComplete="organization"
          maxLength={150}
        />
      </label>
      <label className="block">
        Service
        <select
          className="mt-2 block h-11 w-full rounded-md border bg-background px-2"
          name="service"
          defaultValue={service}
        >
          <option>Not sure yet</option>
          {solutions.map((item) => (
            <option key={item.title}>{item.title}</option>
          ))}
        </select>
      </label>
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="project-details">Project details</label>
          {example && !hasDetails && (
            <button
              type="button"
              className="text-[var(--highlight)] underline underline-offset-4"
              onClick={() => {
                const field = details.current
                if (!field || field.value) return
                field.value = example.text
                setHasDetails(true)
                setCopied("")
                field.focus()
              }}
            >
              Use {example.name.toLowerCase()} example
            </button>
          )}
        </div>
        <Textarea
          id="project-details"
          ref={details}
          onChange={(event) => setHasDetails(Boolean(event.target.value))}
          className="mt-2 min-h-32"
          name="message"
          maxLength={3000}
          required
        />
      </div>
      {fallback && (
        <p className="text-muted-foreground">
          Prepare a draft here, then send it from your email app.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-5">
        <button className="pill primary" disabled={status === "Sending…"}>
          {fallback ? "Open email app" : "Send inquiry"}
          <ArrowUpRight size={16} />
        </button>
        <button
          type="button"
          onClick={async (event) => {
            const data = Object.fromEntries(
              new FormData(event.currentTarget.form!)
            ) as Record<string, string>
            try {
              await navigator.clipboard.writeText(projectBrief(data))
              setCopied("Brief copied")
            } catch {
              setCopied(
                "Clipboard unavailable. Please copy your details manually."
              )
            }
          }}
        >
          Copy brief
        </button>
      </div>
      <div role="status">
        {status} {copied}
      </div>
    </form>
  )
}
