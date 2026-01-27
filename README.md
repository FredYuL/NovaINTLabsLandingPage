# NOVAINT Labs Website

Premium corporate website for NOVAINT Labs LLC, inspired by systems engineering aesthetics.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS + Shadcn UI
- **Motion**: Framer Motion
- **Language**: TypeScript

## Getting Started

1. Install dependencies:
   ```bash
   pnpm install
   # or
   npm install
   ```

2. Run the development server:
   ```bash
   pnpm dev
   # or
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Structure

- `/app`: Pages and Layouts (App Router)
- `/components`: UI and feature components
  - `/ui`: Reusable primitives (shadcn-like)
  - `/home`: Homepage specific sections
- `/lib`: Utilities and static data
- `/public`: Static assets

## Deployment

The project is ready for deployment on Vercel.

1. Push to GitHub/GitLab.
2. Import project in Vercel.
3. Deploy.

No environment variables are strictly required for the build, but you may want to add API keys for actual email sending integration in `/app/api/contact/route.ts`.

