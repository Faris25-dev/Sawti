# Sawti (صوتي)

وسيلة تواصل بديلة، بالعربي وبلهجة أهلك.

Sawti is an Arabic communication app (AAC) for children and adults who have difficulty speaking. They tap symbols or type, and the app says it aloud in their dialect. The first version is in Jordanian Arabic.

## Where things stand

We are starting the app from scratch, so there is no app code here yet. The build runs from 27 December 2026 to 10 January 2027. The live link and 2-minute video are due on 11 January.

## What is in this repo

| Path | What it is |
|---|---|
| [docs/Sawti-design-and-code-rules.md](docs/Sawti-design-and-code-rules.md) | Screen design, user needs, first words, privacy and code rules. Read this first. It is a draft. A speech therapist has commented on it, but has not approved it. |
| [AGENTS.md](AGENTS.md) | Instructions for AI coding assistants. |
| `Faris` branch | The old prototype, kept only as a reference. Do not merge it. |

The new app will be a mobile app. Expo with TypeScript is the proposed setup, described in section 7 of the rules.

## How we work

1. Update `main`, then create a branch for one small feature, such as `sentence-bar`.
2. Commit when it works, and try it on a real Android phone.
3. Open a pull request into `main` and ask a teammate to look at it.

Never commit keys, passwords, or the names, photos or messages of people who use the app.
