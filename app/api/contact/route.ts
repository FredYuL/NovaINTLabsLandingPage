import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, company, message } = body

    // Validate inputs
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Server-side logging (simulated email sending)
    console.log("--- Contact Form Submission ---")
    console.log(`Date: ${new Date().toISOString()}`)
    console.log(`From: ${name} <${email}>`)
    console.log(`Company: ${company || "N/A"}`)
    console.log(`Message: ${message}`)
    console.log("-------------------------------")

    // In a real app, you would integrate Resend or SendGrid here
    // await resend.emails.send({ ... })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Contact API Error:", error)
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    )
  }
}

