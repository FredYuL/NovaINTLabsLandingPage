export const caseStudies = [
  {
    slug: "nutrition-coaching-platform",
    title: "Nutrition Coaching Platform",
    oneLiner: "Scaling personalized nutrition to 100k+ users.",
    description: "Built a high-performance coaching platform integrating real-time chat, meal planning algorithms, and wearable data sync.",
    challenge: "The client faced scalability issues with their MVP built on no-code tools. Database latency was high, and real-time features were unreliable.",
    solution: "We re-engineered the backend using Node.js and PostgreSQL, implemented Redis for caching, and built a reactive frontend with Next.js.",
    architecture: [
      { name: "Frontend", value: "Next.js / React" },
      { name: "Backend", value: "Node.js / NestJS" },
      { name: "Database", value: "PostgreSQL / Redis" },
      { name: "Realtime", value: "WebSockets" }
    ],
    results: [
      "99.99% Uptime achieved",
      "<50ms API Latency",
      "200% User Growth"
    ],
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Redis", "AWS"]
  },
  {
    slug: "ai-customer-insights",
    title: "AI Customer Insights Pipeline",
    oneLiner: "Processing terabytes of customer feedback in real-time.",
    description: "Architected a data pipeline to ingest, process, and analyze customer support tickets using LLMs to surface actionable insights.",
    challenge: "Manual analysis of support tickets was slow and inconsistent. The client needed a way to automatically categorize and extract sentiment.",
    solution: "We built an event-driven pipeline using Kafka and Python. Text is processed via OpenAI API with a custom fallback model for PII redaction.",
    architecture: [
      { name: "Ingestion", value: "Kafka / Webhooks" },
      { name: "Processing", value: "Python / LangChain" },
      { name: "Storage", value: "Vector DB / Snowflake" },
      { name: "Visualization", value: "Next.js Dashboard" }
    ],
    results: [
      "10x Faster Analysis",
      "40% Reduction in Churn",
      "Automated Triage"
    ],
    techStack: ["Python", "Kafka", "OpenAI", "Vector DB", "React"]
  },
  {
    slug: "realtime-marketplace",
    title: "Real-time Marketplace Infra",
    oneLiner: "Sub-second bidding engine for high-value assets.",
    description: "Developed the core infrastructure for a luxury goods auction platform requiring absolute consistency and low latency.",
    challenge: "Race conditions in the previous system led to double-sold items and user frustration during high-traffic auctions.",
    solution: "Implemented an atomic transaction engine and optimistic UI updates. Used WebSockets for instant bid propagation.",
    architecture: [
      { name: "Core Engine", value: "Go / gRPC" },
      { name: "State", value: "Redis Cluster" },
      { name: "Client", value: "React Native / Web" }
    ],
    results: [
      "0 Race Conditions",
      "500ms Bid Confirmations",
      "$50M+ Transacted"
    ],
    techStack: ["Go", "gRPC", "Redis", "Next.js", "PostgreSQL"]
  },
    {
    slug: "internal-tooling",
    title: "Internal Tooling Modernization",
    oneLiner: "Unifying 5 legacy dashboards into one cohesive OS.",
    description: "Consolidated fragmented internal tools into a single design system and federated application architecture.",
    challenge: "Operations teams wasted hours switching between disjointed tools with poor UX and inconsistent data.",
    solution: "Designed a new internal design system and migrated legacy micro-frontends to a unified shell application.",
    architecture: [
      { name: "Shell", value: "Next.js App Router" },
      { name: "Components", value: "Custom Design System" },
      { name: "Auth", value: "SSO / OIDC" }
    ],
    results: [
      "30% Ops Efficiency",
      "Unified Auth",
      "Reduced Onboarding Time"
    ],
    techStack: ["React", "Turborepo", "Storybook", "GraphQL"]
  }
]

export const solutions = [
  {
    title: "Product Engineering",
    description: "Web and mobile products, from the first prototype to launch.",
    for: "Startups & Scale-ups",
    timeline: "3-6 months",
    deliverables: ["Web/Mobile Apps", "Design Systems", "API Integrations"],
    details: "We act as your dedicated product team. We don't just write code; we help shape the roadmap, design the UX, and ensure product-market fit through rapid iteration."
  },
  {
    title: "Applied AI & Data Systems",
    description: "AI tools that turn support tickets and internal data into searchable insights.",
    for: "Enterprise Innovation Teams",
    timeline: "2-4 months",
    deliverables: ["RAG Pipelines", "Custom Models", "Data Warehousing"],
    details: "Move beyond the hype. We build robust data infrastructure and practical AI applications that solve real business problems, focusing on security and accuracy."
  },
  {
    title: "Infrastructure & Reliability",
    description: "Cloud migrations, automated deployments and performance tuning.",
    for: "CTOs & Engineering VPs",
    timeline: "1-3 months",
    deliverables: ["Cloud Migration", "CI/CD Setup", "Performance Audit"],
    details: "Sleep better at night. We audit your infrastructure, optimize costs, improve security, and set up automated pipelines for reliable deployments."
  }
]

