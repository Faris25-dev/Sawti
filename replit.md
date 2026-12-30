# Sawti: guide for Replit Agent

Arabic AAC app (Jordanian). Expo SDK 58, React Native, strict TypeScript, pnpm, Node 22.13+. Data stays on the device: no login, no Replit database. The small server in `server/` only sends the web page and makes the online voice. It saves nothing.

## Before you write code

1. Read `AGENTS.md`, then only the sections of `docs/Sawti-design-and-code-rules.md` for the rule IDs in the task. The Markdown file is the source of truth, not the PDFs.
2. If the task touches saving, words, speech or backup, read `docs/how-to-use-the-data.md`. It has the calls to copy. Do not read all of `src/storage` or `src/domain`.
3. Change only the files the task names. If you need another folder, stop and ask.

## Who owns what

| Folder | Owner |
|---|---|
| `src/components/`, `src/theme/`, the Board, Page, Phrases, BodyMap and Typing screens | Jana |
| `src/data/`, `src/strings/`, the Edit and Settings screens | Faris |
| `src/domain/`, `src/storage/`, `src/speech/`, `App.tsx`, `package.json`, `app.json`, `server/`, `scripts/`, `tests/` | Hashim |

## Commands

| Command | What it does |
|---|---|
| `pnpm install` | Install |
| `pnpm web` | Run on the web. On Replit, use the **Start application** workflow (port 5000) |
| `pnpm check` | Types and tests, about 15 seconds. Run it once, at the end |
| `pnpm build:web` | Build the web page into `dist/` |
| `pnpm audio:index` | Run after adding sounds to `assets/audio/` |
| `pnpm audio:missing` | List the recordings that are still needed |

## Do not

- Do not change `.replit`, `pnpm-lock.yaml` or the build command. Publishing needs no fixes: see "Publish from Replit" in `README.md`.
- Do not add packages, upgrade Expo, or turn on databases, AI Integrations or Reserved VM publishing. Publish with Autoscale and 1 machine.
- Do not save data anywhere but `sawti` in `src/storage/sawti.ts`, or play sound anywhere but `src/speech/speech.ts`.
- Do not put Arabic text in components or screens. It goes in `src/strings/` or `src/data/`.
- Do not test in a browser or redesign screens unless the task says so. Finish with a list of changed files, in under 5 lines.
- Keep this file short. Do not add a history of changes to it.
