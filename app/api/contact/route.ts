import { NextResponse } from "next/server"
import { inbox, projectBrief } from "@/lib/contact"

export async function POST(request: Request) {
  const invalid = () =>
    NextResponse.json({ error: "Invalid inquiry" }, { status: 400 })
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return invalid()
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") return invalid()

  const fields: Record<string, string> = {}
  for (const [key, limit] of Object.entries({
    name: 100,
    email: 254,
    company: 150,
    service: 100,
    message: 3000,
  })) {
    const value = body[key] ?? ""
    if (typeof value !== "string" || value.length > limit) return invalid()
    fields[key] = value.trim()
  }
  if (
    !fields.name ||
    !fields.message ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)
  )
    return invalid()

  const { RESEND_API_KEY, CONTACT_FROM } = process.env
  if (!RESEND_API_KEY || !CONTACT_FROM) {
    return NextResponse.json({ error: "Email unavailable" }, { status: 503 })
  }
  const result = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: CONTACT_FROM,
      to: [inbox],
      reply_to: fields.email,
      subject: "New project inquiry",
      text: projectBrief(fields),
    }),
    signal: AbortSignal.timeout(10000),
  }).catch(() => null)

  return result?.ok
    ? NextResponse.json({ success: true })
    : NextResponse.json({ error: "Email unavailable" }, { status: 502 })
}
