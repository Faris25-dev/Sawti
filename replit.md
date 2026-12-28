# Running Sawti on Replit

## Current setup

- Expo SDK 58 with React Native and strict TypeScript.
- Android-first app with a static web export from the same code.
- Node.js 22.13 or newer and pnpm 10.34.7.
- Arabic interface direction is configured right-to-left.
- The current screen is only a startup shell; the communication board and speech features are not implemented yet.

## Run

Install dependencies with `pnpm install`. The Replit **Start application** workflow runs `pnpm exec expo start --web --host lan --port 5000` for the browser preview.

For local web development, run `pnpm web`. For Android, run `pnpm start` and open the project with Expo Go, or use `pnpm android` where an Android device is connected.

Build a single-page web export with `pnpm exec expo export --platform web`.

## Product rules

Read `docs/Sawti-design-and-code-rules-v0.8.pdf` before changing app code. The Markdown file with version 0.3 is an older draft and is superseded.
