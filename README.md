# ReadEase Demo

Web-based reading-assistance concept prototype (`readease-demo`) that simulates core ReadEase browser-extension controls—Smart Bolding, AI-scored Focus Filtering, summarization, and browser Read Aloud—in a standalone React + Vite interface.

> **Looking for the ReadEase product?**
> This repository contains the standalone web prototype only. It does **not** include the packaged Chrome extension or the hosted production web reader. For the hosted ReadEase web reader and free Chrome extension, visit **[lawrencehua.com/readease](https://lawrencehua.com/readease)**.

## Features

- **Pre-loaded Demo Article** (`types.ts`, `App.tsx`): Ships with a built-in 15-sentence article (`INITIAL_SENTENCES` / `DEMO_TEXT`), pre-computed sentence relevance scores (`35`–`100`), and a pre-written summary (`INITIAL_SUMMARY`), so Smart Bolding, Focus Filter, and Read Aloud work immediately without an API key.
- **Smart Bolding** (`components/ReaderView.tsx`, `components/ControlPanel.tsx`): Toggles first-letter bolding on words of 2 or more characters (`word.length >= 2`) to provide bionic-style fixation anchors.
- **Focus Filter & Intensity Slider** (`components/ReaderView.tsx`, `components/ControlPanel.tsx`): Blurs sentences (`blur-[3px]`, `opacity-40`) whose `relevanceScore` falls below the **Focus Intensity** threshold (`0%`–`90%` in `5%` steps, default `40%`). Hovering a blurred sentence temporarily reveals it, and hovering any sentence shows its relevance score tooltip.
- **Read Aloud** (`App.tsx`, `components/ControlPanel.tsx`): Uses the browser's Web Speech API (`window.speechSynthesis` / `SpeechSynthesisUtterance` at `rate: 1.0`, `pitch: 1.0`) with start/stop controls. When Focus Filter is active, only visible sentences (`relevanceScore >= filterThreshold`) are spoken.
- **Custom Text Editing & AI Analysis** (`App.tsx`, `services/geminiService.ts`): Click **Edit Text** to paste custom text (**Done Editing** re-splits text into sentences with default score `100` and clears the previous summary), then click **Analyze with AI** to request a concise summary (prompted for max 3 sentences) and per-sentence `0`–`100` relevance scores from Gemini (`gemini-2.5-flash` via `@google/genai`, defaulting missing/falsy scores to `50`). Successful analysis automatically turns Focus Filter on. **Reset Demo** restores the built-in article and defaults.

## Tech Stack

- **UI**: React `^19.2.0`, React DOM `^19.2.0`, TypeScript `~5.8.2`, `lucide-react` `^0.555.0`
- **Tooling**: Vite `^6.2.0`, `@vitejs/plugin-react` `^5.0.0`
- **Styling**: Tailwind CSS via CDN (`https://cdn.tailwindcss.com`) and Google Fonts (`Inter`, `Merriweather`) in `index.html`
- **AI SDK**: `@google/genai` `^1.30.0` (`gemini-2.5-flash`)

## Project Structure

```text
.
├── App.tsx                     # Root state, edit/view flow, AI analysis trigger, Web Speech API handlers
├── components/
│   ├── ControlPanel.tsx        # Sidebar toggles, Focus Intensity slider (0%–90%), Read Aloud, AI Summary card
│   └── ReaderView.tsx          # Sentence rendering, Smart Bolding, blur-by-threshold & hover reveal
├── services/
│   └── geminiService.ts        # Regex sentence splitting and structured-JSON Gemini API call
├── types.ts                    # TypeScript interfaces and pre-computed demo article/scores/summary
├── index.tsx                   # React root mount
├── index.html                  # HTML shell (Tailwind CDN, Google Fonts, CDN importmap)
├── vite.config.ts              # Vite dev server (0.0.0.0:3000), '@' alias, GEMINI_API_KEY define mapping
├── metadata.json               # Demo name and description
├── package.json                # Dependencies and npm scripts (dev, build, preview)
└── tsconfig.json               # TypeScript compiler configuration
```

## Local Setup

**Prerequisites:** Node.js and npm.

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure your Gemini API key (optional; required only for *Analyze with AI*):**
   Create a `.env.local` file in the repository root (gitignored via `*.local` in `.gitignore`):
   ```env
   GEMINI_API_KEY=<your-gemini-api-key>
   ```
   `vite.config.ts` reads `GEMINI_API_KEY` via `loadEnv(mode, '.', '')` and injects it into both `process.env.API_KEY` and `process.env.GEMINI_API_KEY`; `services/geminiService.ts` reads `process.env.API_KEY`. Without a key set, the pre-loaded demo article controls still operate, while **Analyze with AI** displays `"API Key not found in environment variables"`.
3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Available npm scripts from `package.json`:
   - `npm run dev` — starts Vite (`vite`, configured for `host: '0.0.0.0'`, `port: 3000`)
   - `npm run build` — runs `vite build`
   - `npm run preview` — runs `vite preview`

## Security & Prototype Scope Notes

- **Client-side API key bundling (local use only):** `vite.config.ts` injects `GEMINI_API_KEY` directly into client-side code via Vite `define`, and `services/geminiService.ts` calls the Gemini API directly from the browser. **Do not deploy this prototype publicly with a live API key**—move Gemini requests behind a server-side proxy before any public deployment.
- **Dev server network binding:** `vite.config.ts` binds the Vite dev server to `0.0.0.0:3000`.
- **Prototype limitations / non-claims:**
  - This repository is a standalone frontend concept prototype (`readease-demo`) with no backend, authentication, persistence, automated test suite, or CI workflow.
  - `index.html` currently declares a CDN `importmap` and omits a `<script type="module" src="/index.tsx"></script>` entry tag; running directly via local Vite requires adding that module script tag to `index.html`.
  - Sentence splitting in `services/geminiService.ts` uses a simple regular expression (`[^.!?]+[.!?]+|[^.!?]+$`) rather than `Intl.Segmenter` or a dedicated NLP tokenizer.
  - The top-navbar `Documentation` link in `App.tsx` is currently a placeholder (`href="#"`).
  - No license file is currently included in this repository.
