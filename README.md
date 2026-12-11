This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Application architecture

This project uses the Next.js App Router with source code under `src/`. Keep route files in `src/app`; pages should compose UI and delegate feature behavior rather than becoming feature modules themselves.

### Current source tree

```text
src/
└── app/
    ├── favicon.ico
    ├── globals.css
    ├── layout.tsx
    └── page.tsx
```

The app is currently a starter page and has no implemented Virtual Office features yet. Keep this tree small until real feature code is added; do not create empty feature folders or placeholder exports.

### Where code belongs as the app grows

```text
src/
├── app/                  # Routes, layouts, and route-level loading/error UI
├── components/
│   ├── ui/               # Reusable, feature-agnostic UI primitives
│   ├── shared/           # Reusable composed UI shared across features
│   └── layout/           # Shared navigation and application shell UI
├── features/
│   └── [feature]/
│       ├── api/          # Feature API requests, when needed
│       ├── components/   # UI owned by this feature
│       ├── hooks/        # Feature hooks, when needed
│       ├── schemas/      # Validation schemas, when needed
│       └── types/        # Feature-specific types
├── hooks/                # Hooks genuinely shared across features
├── lib/                  # Shared utilities and configuration
├── services/             # Shared external integrations, only when needed
├── types/                # Shared application types, only when needed
└── constants/            # Shared constants, only when needed
```

Create a feature folder when implementing it (for example `auth`, `members`, `attendance`, `dashboard`, `workspace`, `meetings`, `recordings`, `organizations`, or `integrations`), and add only the subfolders that feature actually uses. Keep feature-specific UI, API calls, and types together; put UI in `components/ui` or `components/shared` only when it is reusable outside its owning feature. Avoid duplicate API layers, unnecessary global state, and barrel files.

Layouts and pages are Server Components by default. Add `"use client"` only at the smallest component boundary that needs state, event handlers, effects, or browser APIs. The `@/*` alias already points to `src/*`.

### Existing project setup

The project currently uses Next.js 16, React 19, TypeScript, and Tailwind CSS 4. No query, form, validation, or component library is configured, so keep using the existing stack unless an implemented feature establishes a concrete need for another dependency. The root layout, global styles, TypeScript alias, ESLint setup, and Next.js configuration remain the shared application foundation.
