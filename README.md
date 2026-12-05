# LogicBridge

LogicBridge is a Gemini-powered agentic Socratic debugging coach built for massive open online course (MOOC) students. Instead of returning copy-pasteable code fixes, LogicBridge diagnoses the underlying conceptual bug and guides learners step by step through symptom mapping, mental model checks, dry-run tracing, and self-fix verification.

## Key Capabilities

- **No-Solution Guardrail (Dual Layer)**: Enforces a strict syntax-lock via Gemini system instructions and a client-side `guardrailValidator.ts` sanitizer that blocks fenced code blocks, diff patches, direct replacement lines, and prompt-injection requests.
- **Split-Pane Debug Studio**: Line-numbered light-mode source editor (`Python`, `JavaScript`, `C++`, `Java`), stack trace panel, `Diagnose Logic`, and `Verify My Fix` workflows where the student retains 100% ownership of code edits.
- **4-Stage Progressive Hint Ladder**: Guides learners from *Symptom Mapping* -> *Mental Model Check* -> *Core Concept Clue* -> *Self-Fix Verification*.
- **Interactive Dry-Run Execution Tracer**: Step-by-step variable state table with a *Predict Next Value* checkpoint before the crash line.
- **MOOC Library & Debugging Journal**: Pre-loaded coursework cases with `localStorage` persistence (`logicbridge_state_v1`), editable student takeaway notes, and KPI tracking.
- **Zero-Setup Demo Coach Fallback & Flexible Gemini Live**: Works out-of-the-box without an API key (`Demo Coach Mode`), and activates `Gemini Live` (`gemini-2.5-flash`) either via `VITE_GEMINI_API_KEY` at build/dev time or by clicking the header status badge (`Demo Coach Mode`) to supply a session-only Gemini API key directly in the browser.

## Local Development

```bash
npm install
cp .env.example .env
# Optional: add your Gemini API key to .env
npm run dev
```

## Verification & Testing

```bash
npm run typecheck
npm test
npm run build
```

## Public Deployment (GitHub Pages / Vercel / Cloud Run)

### Option 1: GitHub Pages (Included Workflow)
1. Push `main` to GitHub (`https://github.com/pulkitkumarmle-lang/Project1`).
2. In your GitHub repo, open **Settings -> Pages** and set **Source** to **GitHub Actions**.
3. *(Optional for Gemini Live for all visitors)* Open **Settings -> Secrets and variables -> Actions** and add a repository secret named `VITE_GEMINI_API_KEY`.
4. Every push to `main` automatically runs tests, builds `dist/`, and publishes to `https://<username>.github.io/<repo>/`.

### Option 2: Vercel (1-Click Import)
Import this GitHub repository on [vercel.com/new](https://vercel.com/new) and optionally add `VITE_GEMINI_API_KEY` in Environment Variables.

### Option 3: Google Cloud Run (Docker)

```bash
docker build -t logicbridge .
docker run -p 8080:8080 logicbridge
```
