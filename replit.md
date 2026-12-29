# Running Sawti on Replit

## Current setup

- Expo SDK 58 with React Native and strict TypeScript.
- Tablet-first app with a web export from the same code; iPad and Android tablets are supported.
- Android 7.0+ and iOS/iPadOS 16.4+ are the minimum supported versions.
- Node.js 22.13 or newer and pnpm 10.34.7.
- Arabic interface direction is configured right-to-left.
- The 24-word board and speech are implemented. Custom grid sizes and on-device backup/restore are not included in the current tablet redesign.

## Run

Install dependencies with `pnpm install`. The Replit **Start application** workflow runs `pnpm exec expo start --web --host lan --port 5000` for the browser preview.

For local web development, run `pnpm web`. For Android, run `pnpm start` and open the project with Expo Go, or use `pnpm android` where an Android device is connected.

Build a single-page web export with `pnpm exec expo export --platform web`.

## Product rules

Read `docs/Sawti-design-and-code-rules.md` before changing app code. This Markdown file is the source of truth; PDFs are reference copies. The v0.8 PDF is superseded.
