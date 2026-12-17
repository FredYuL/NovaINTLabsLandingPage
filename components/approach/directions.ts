// Curated examples. The same direction powers the transcript, prototype and plan.
export const directions = [
  {
    name: "Decision log",
    purpose: "Find out what changed and who agreed to it.",
    excerpt: "Let’s open the beta to everyone on Monday.",
    addition: "Actually, keep it invite-only until the load test passes.",
    alternative: "The launch team just approved that date.",
    initial: {
      status: "Proposed",
      output: "Open the beta to everyone on Monday.",
      review:
        "No one has confirmed the proposal. Keep it out of the list of final decisions.",
    },
    revised: {
      status: "Revised",
      output: "Keep the beta invite-only until the load test passes.",
      review:
        "The second sentence replaces the original plan. Leave the public launch date open.",
    },
    alternate: {
      status: "Approved",
      output:
        "The launch team approved opening the beta to everyone on Monday.",
      review:
        "Record Monday as the launch date and attach the approval quote so the team can check it.",
    },
    steps: [
      "Find a meeting where a proposal was mistaken for an agreement. Mark the exact words that settle the question.",
      "Extract one decision, its status and a quote. Let a teammate open the quote in the original transcript.",
      "Test corrections, tentative dates and disagreements. Flag any proposal that the model incorrectly calls final.",
      "Pilot the log with one team. Require approval before publishing and track how often reviewers change a status.",
    ],
  },
  {
    name: "Action tracker",
    purpose: "Turn commitments into tasks with clear owners.",
    excerpt: "Someone needs to test the new checkout by Friday.",
    addition: "I’ll take that one.",
    alternative: "Sam already finished the tests this morning.",
    initial: {
      status: "Owner missing",
      output: "Test the new checkout by Friday. Owner unassigned.",
      review:
        "The speaker named a task, but didn’t claim it. Ask who will do the work.",
    },
    revised: {
      status: "Owner found",
      output: "Mira will test the new checkout by Friday.",
      review:
        "The speaker volunteered. Show Mira a draft task to confirm before adding it to the team board.",
    },
    alternate: {
      status: "Already done",
      output: "Sam completed the checkout tests this morning.",
      review:
        "Look for an existing task to close. Creating a new one would send someone back to test it twice.",
    },
    steps: [
      "Watch a project lead turn a transcript into tasks. Mark the places where they have to ask who owns the work.",
      "Extract a task, an owner and a due date into a draft. Let the owner correct any field before saving.",
      "Try unassigned tasks, ambiguous names and speakers volunteering for someone else. Count incorrect assignments.",
      "Connect one team board. Require owner confirmation and check for duplicate tasks before writing to it.",
    ],
  },
  {
    name: "Follow-up writer",
    purpose: "Draft an update for people who missed the call.",
    excerpt: "We can send the prototype to the client today.",
    addition: "Wait for design approval before you share the link.",
    alternative: "They’d prefer a live walkthrough instead.",
    initial: {
      status: "Draft ready",
      output:
        "The prototype is ready to share today. Would you like a walkthrough?",
      review:
        "Show the proposed update to the sender. They choose the recipients and review the wording.",
    },
    revised: {
      status: "Waiting for approval",
      output: "We’ll share the prototype once design signs off.",
      review:
        "Approval is still pending. Omit the link and avoid promising a delivery date.",
    },
    alternate: {
      status: "Meeting request",
      output: "When would be a good time to walk you through the prototype?",
      review:
        "The client asked for a live demo. Invite them to suggest a time and leave the link out.",
    },
    steps: [
      "Compare the meeting transcript with the note the team actually sent. Identify details that should stay internal.",
      "Generate a short draft for a specific reader. Show the source sentence beside each claim.",
      "Test changed dates, internal comments and pending approvals. Check each draft for unsupported promises or leaked links.",
      "Let a small group create drafts in their email app. Keep sending manual and review the edits people make.",
    ],
  },
  {
    name: "Risk monitor",
    purpose: "Spot blockers before they delay a release.",
    excerpt: "The data export is still failing.",
    addition: "Our Friday launch depends on that export.",
    alternative: "The backup export passed, so we can launch on time.",
    initial: {
      status: "Impact unknown",
      output: "The export is failing. Which teams depend on it?",
      review: "Ask what the failure affects before raising a launch alert.",
    },
    revised: {
      status: "Launch at risk",
      output: "Friday’s launch is at risk until the export works.",
      review:
        "Flag the dependency for the release lead. Keep the launch date unchanged until they review it.",
    },
    alternate: {
      status: "Workaround ready",
      output: "The backup export passed. Launch can go ahead.",
      review:
        "Remove the launch warning. Keep the original export failure open for investigation.",
    },
    steps: [
      "Review a delayed release with the team. Find the first mention of the blocker in their meeting notes.",
      "Link one reported problem to a release date and show the sentence that connects them.",
      "Try vague warnings, failed fixes and working backups. Check which alerts a release lead would dismiss.",
      "Pilot a daily digest with one team. Let the release lead confirm or dismiss each warning.",
    ],
  },
]

export const stages = [
  "Study the work",
  "Build one interaction",
  "Try to break it",
  "Release to a small team",
]

type Direction = (typeof directions)[number]

export function sample(direction: Direction, variant: number) {
  if (variant === 2)
    return { addition: direction.alternative, ...direction.alternate }
  if (variant === 1)
    return { addition: direction.addition, ...direction.revised }
  return { addition: "", ...direction.initial }
}

export function buildPlan(direction: Direction, variant = 0, completed = 0) {
  const trial = sample(direction, variant)
  const transcript = [direction.excerpt, trial.addition]
    .filter(Boolean)
    .join(" ")
  const done = Math.max(0, Math.min(Math.trunc(completed), stages.length))
  return [
    "NOVAINT Labs  /  " + direction.name,
    "Illustrative AI product plan",
    "",
    direction.purpose,
    "",
    "Test transcript",
    "Mira said “" + transcript + "”",
    "",
    "Expected output",
    trial.status,
    trial.output,
    trial.review,
    "",
    done + " of " + stages.length + " steps complete",
    "",
    ...direction.steps.map(
      (step, i) =>
        (i < done ? "[x] " : "[ ] ") + i + "  " + stages[i] + "\n" + step + "\n"
    ),
    "https://novaintlabs.com",
  ].join("\n")
}
