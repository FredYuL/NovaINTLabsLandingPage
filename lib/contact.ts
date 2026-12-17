export const inbox = "contact@novaintlabs.com"

export function projectBrief({
  name,
  email,
  service,
  company,
  message,
}: Record<string, string>) {
  return [
    service,
    message,
    [name, company, email].filter(Boolean).join(" · "),
  ].join("\n\n")
}
