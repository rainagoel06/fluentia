# Fluentia

> **Write better. Communicate clearly.**

Fluentia is an AI-powered writing assistant and document editor built with **Next.js 14**, **TypeScript**, **Tailwind CSS**, and **Groq (`llama-3.3-70b-versatile`)**. It combines instant client-side grammar/spelling checks with contextual AI analysis, inline suggestions, document text extraction, and writing-health scoring.

---

## Features

- **Hybrid Grammar & Spelling Analysis**
  - Instant local rule-based checks (`lib/grammar.ts`) for common misspellings, subject-verb agreement, irregular past tense, contractions, articles, homophones, punctuation, and filler words.
  - Deep contextual AI analysis via `/api/analyze` powered by Groq's `llama-3.3-70b-versatile` model, with automatic chunking for long documents.
- **Interactive Document Editor (`components/DocumentEditor.tsx`)**
  - Inline severity highlights (`error`, `warning`, `style`) with click popovers showing explanations, replacement previews, and alternatives.
  - Individual **Accept / Ignore** actions, **Apply All Suggestions**, and **Auto Correct**.
  - **Groq AI Polish** (`/api/rewrite`) to refine clarity, flow, and structure.
  - Dialect support for **American**, **British**, **Canadian**, and **Australian** English (`lib/types.ts`).
- **Writing Health & Readability Metrics**
  - Live overall score (`0–100`) and breakdown across **Grammar**, **Spelling**, **Punctuation**, **Clarity**, **Readability**, and **Tone**, plus word/sentence stats.
- **Document Upload & Extraction (`/api/extract-text`)**
  - Extracts text from `.pdf` (`pdf-parse`), `.docx` (`mammoth`), `.txt`, and `.md` files.
- **Dashboard, Document Management & History**
  - Create, rename, search, and delete documents, review correction history, and customize editor/appearance settings (`lib/store.ts`).
  - Includes a built-in **Instant Demo Login** on `/login`.

---

## Tech Stack

- **Framework:** Next.js 14 (App Router), React 18, TypeScript
- **Styling:** Tailwind CSS
- **AI Inference:** Groq API (`llama-3.3-70b-versatile`)
- **File Parsing:** `pdf-parse`, `mammoth`

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/rainagoel06/fluentia.git
cd fluentia
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root and add your Groq API key:

```env
GROQ_API_KEY=your_groq_api_key_here
```

*(Note: `.env.local` is gitignored. Without `GROQ_API_KEY`, `/api/analyze` and `/api/rewrite` will return a configuration error, while the local rule engine in `lib/grammar.ts` continues to run client-side.)*

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Start the production server |
| `npx tsc --noEmit` | Run TypeScript type checking |

---

## Project Structure

```text
fluentia/
├── app/
│   ├── (app)/
│   │   ├── dashboard/       # Writing health overview & quick actions
│   │   ├── documents/       # Main document editor view
│   │   ├── history/         # Analyzed document history
│   │   ├── settings/        # Profile, editor, tone & theme settings
│   │   └── layout.tsx       # Authenticated app shell & sidebar
│   ├── api/
│   │   ├── analyze/         # Groq AI grammar & writing analysis endpoint
│   │   ├── extract-text/    # PDF, DOCX, TXT, MD text extraction endpoint
│   │   └── rewrite/         # Groq AI text polishing/rewriting endpoint
│   ├── login/               # Login page (with Instant Demo Login)
│   ├── signup/              # Sign-up page
│   ├── forgot-password/     # Password reset UI
│   ├── globals.css          # Theme CSS variables & Tailwind utilities
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Landing page
├── components/
│   ├── AuthForm.tsx         # Login, signup, and password reset forms
│   ├── DocList.tsx          # Document & history list view
│   ├── DocumentEditor.tsx   # Studio editor, inline popovers & health panel
│   └── Logo.tsx             # Brand logo component
├── lib/
│   ├── grammar.ts           # Local grammar, spelling & scoring engine
│   ├── store.ts             # Client-side localStorage accounts, docs & settings
│   └── types.ts             # Shared TypeScript interfaces
├── scripts/
│   └── test-grammar-engine.ts
└── middleware.ts            # Cookie-based route guard for app routes
```
