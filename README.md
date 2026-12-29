# Sawti (صوتي)

وسيلة تواصل بديلة، بالعربي وبلهجة أهلك.

Sawti is an Arabic communication app (AAC) for children and adults who have difficulty speaking. They tap symbols or type, and the app says it aloud in their dialect. The first version is in Jordanian Arabic.

## Where things stand

The 24-word board, speech, and local profile storage are in place. We are updating the interface for the new tablet-first rules. Custom board sizes and local backup/restore are not part of this redesign pass. The build runs from 27 December 2026 to 10 January 2027. The live link and 2-minute video are due on 11 January.

## What is in this repo

| Path | What it is |
|---|---|
| [docs/Sawti-design-and-code-rules.md](docs/Sawti-design-and-code-rules.md) | Current source of truth for screen, word, privacy and code rules. Read this first. The team has agreed on it for now, and it may still change. No therapist has approved it. |
| [docs/Sawti-design-and-code-rules-v0.9.pdf](docs/Sawti-design-and-code-rules-v0.9.pdf) | PDF reference copy of the current rules. The Markdown file is authoritative. |
| [docs/Sawti-design-and-code-rules-v0.8.pdf](docs/Sawti-design-and-code-rules-v0.8.pdf) | Previous rules, superseded by v0.9. |
| [AGENTS.md](AGENTS.md) | Instructions for AI coding assistants. |
| `Faris` branch | The old prototype, kept only as a reference. Do not merge it. |

The app is tablet-first: Android tablets, then iPad, then phones. It uses Expo SDK 58 with strict TypeScript. To start the web preview, run `pnpm install` once, then `pnpm web`. The Replit **Start application** workflow runs the web preview on port 5000. Use `pnpm start` to open the Expo development server for Android or tablet testing.

## How we work

1. Update `main`, then create a branch for one small feature, such as `sentence-bar`.
2. Commit when it works, and check it in the browser's tablet view and on a real Android device.
3. Open a pull request into `main` and ask a teammate to look at it.

Never commit keys, passwords, or the names, photos or messages of people who use the app.
