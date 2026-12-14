# ReadEase Demo

Web-based reading-assistance concept prototype (`readease-demo`) that simulates core ReadEase browser-extension controls—Smart Bolding, AI-scored Focus Filtering, summarization, and browser Read Aloud—in a standalone React + Vite interface.

> **Looking for ReadEase?**
> This repository contains the standalone web prototype only. It does **not** include the packaged Chrome extension or hosted web reader. For the hosted ReadEase web reader and Chrome extension page, visit **[lawrencehua.com/readease](https://lawrencehua.com/readease)**.

## Features

- **Pre-loaded Demo Article** (`types.ts`, `App.tsx`): Ships with a built-in 15-sentence article (`INITIAL_SENTENCES` / `DEMO_TEXT`), pre-computed sentence relevance scores (`35`–`100`), and a pre-written summary (`INITIAL_SUMMARY`), so Smart Bolding, Focus Filter, and Read Aloud operate without calling the Gemini API.
- **Smart Bolding** (`components/ReaderView.tsx`, `components/ControlPanel.tsx`): Toggles bold styling on the first character (`word.charAt(0)`) of each whitespace-separated token, skipping tokens shorter than 2 characters (`word.length < 2`), to provide bionic-style visual anchors.
- **Focus Filter & Intensity Slider** (`components/ReaderView.tsx`, `components/ControlPanel.tsx`): Blurs sentences (`blur-[3px]`, `opacity-40`) whose `relevanceScore` falls below the **Focus Intensity** threshold (`0%`–`90%` in `5%` steps, default `40%`). Hovering a blurred sentence temporarily reveals it, and hovering any sentence shows its relevance score tooltip.
- **Read Aloud** (`App.tsx`, `components/ControlPanel.tsx`): Uses the browser's Web Speech API (`window.speechSynthesis` / `SpeechSynthesisUtterance` at `rate: 1.0`, `pitch: 1.0`) with **Read Aloud** / **Stop Reading** controls. When Focus Filter is active, only visible sentences (`relevanceScore >= filterThreshold`) are spoken.
- **Custom Text Editing & AI Analysis** (`App.tsx`, `services/geminiService.ts`): Click **Edit Text** to paste custom text (**Done Editing** re-splits text into sentences with default score `100` and clears the previous summary), then click **Analyze with AI** to request a concise summary (prompted for max 3 sentences) and per-sentence `0`–`100` relevance scores from Gemini (`gemini-2.5-flash` via `@google/genai`, defaulting missing or falsy scores to `50` via `json.scores[index] || 50`). Successful analysis automatically enables Focus Filter. **Reset Demo** restores the built-in article and default settings.

## Tech Stack

- **UI**: React `^19.2.0`, React DOM `^19.2.0`, TypeScript `~5.8.2`, `lucide-react` `^0.555.0`
- **Tooling**: Vite `^6.2.0`, `@vitejs/plugin-react` `^5.0.0`, `@types/node` `^22.14.0`
- **Styling**: Tailwind CSS via CDN (`https://cdn.tailwindcss.com`) and Google Fonts (`Inter`, `Merriweather`) in `index.html`
- **AI SDK**: `@google/genai` `^1.30.0` (`gemini-2.5-flash`)

## Project Structure

```text
.
├── App.tsx                     # Root state, edit/view flow, AI analysis trigger, Web Speech API handlers
├── components/
│   ├── ControlPanel.tsx        # Sidebar toggles, Focus Intensity slider (0%–90%), Read Aloud, AI Summary card
│   └── ReaderView.tsx          # Sentence rendering, first-character Smart Bolding, blur-by-threshold & hover reveal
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
2. **Wire the module entry script in `index.html` (required for local Vite serving):**
   `index.html` currently declares a CDN `importmap` without a `<script type="module" src="/index.tsx"></script>` entry tag, so serving it unmodified renders an empty `#root`. Add `<script type="module" src="/index.tsx"></script>` inside `<body>` after `<div id="root"></div>` before starting the local dev server.
3. **Configure your Gemini API key (optional; required only for *Analyze with AI*):**
   Create a `.env.local` file in the repository root (gitignored via `*.local` in `.gitignore`):
   ```env
   GEMINI_API_KEY=<your-gemini-api-key>
   ```
   `vite.config.ts` loads `GEMINI_API_KEY` via `loadEnv(mode, '.', '')` and maps it into both `process.env.API_KEY` and `process.env.GEMINI_API_KEY` via Vite `define`; `services/geminiService.ts` checks `process.env.API_KEY` and throws `"API Key not found in environment variables"` if unset/empty when **Analyze with AI** is triggered. The pre-loaded demo controls (Smart Bolding, Focus Filter, and Read Aloud) do not invoke the Gemini API.
4. **Run the development server:**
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
  - This repository is a standalone frontend concept prototype (`readease-demo`) with no backend, authentication, persistence, automated test suite, or GitHub Actions CI workflow.
  - As noted in **Local Setup**, `index.html` currently omits a `<script type="module" src="/index.tsx"></script>` entry tag and uses a CDN `importmap` plus Tailwind CDN.
  - Sentence splitting in both `App.tsx` (`parseText`) and `services/geminiService.ts` (`analyzeContent`) uses a simple regular expression (`[^.!?]+[.!?]+|[^.!?]+$`) rather than `Intl.Segmenter` or a dedicated NLP tokenizer.
  - The top-navbar `Documentation` link in `App.tsx` is currently a placeholder (`href="#"`).
  - No `LICENSE` file is currently committed to this repository.
