# Sawti (صوتي)

وسيلة تواصل بديلة، بالعربي وبلهجة أهلك.

Sawti is an Arabic communication app (AAC) for children and adults who have difficulty speaking. They tap symbols or type, and the app says it aloud in their dialect. The first version is in Jordanian Arabic.

## Where things stand

The 24-word board, folders, typing and the body page speak. An adult holds **إعدادات** for 3 seconds to edit words, pictures, folders, board size and profiles, and to make a backup. Sara and Majdi's Jordanian sounds are in the app for the main board and quick phrases. The other words use the device's voice for now. Everything works without internet, also on the web page after its first visit. The build runs from 27 December 2026 to 10 January 2027. The live link and 2-minute video are due on 11 January.

## What is in this repo

| Path | What it is |
|---|---|
| [docs/Sawti-design-and-code-rules.md](docs/Sawti-design-and-code-rules.md) | Current source of truth for screen, word, privacy and code rules. Read this first. The team has agreed on it for now, and it may still change. No therapist has approved it. |
| [docs/how-to-use-the-data.md](docs/how-to-use-the-data.md) | How the screens use saved data, speech and backup. |
| [docs/Sawti-design-and-code-rules-v0.11.pdf](docs/Sawti-design-and-code-rules-v0.11.pdf) | PDF reference copy of the current rules. The Markdown file is authoritative. |
| [docs/Sawti-design-and-code-rules-v0.8.pdf](docs/Sawti-design-and-code-rules-v0.8.pdf) | Previous rules, superseded by v0.11. |
| [AGENTS.md](AGENTS.md) | Instructions for AI coding assistants. |

The app is tablet-first: Android tablets, then iPad, then phones. It uses Expo SDK 58 with strict TypeScript. To start the web preview, run `pnpm install` once, then `pnpm web`. The Replit **Start application** workflow runs the web preview on port 5000. Use `pnpm start` to open the Expo development server for Android or tablet testing.

## Check, build and publish

- `pnpm check` runs the type check and the tests.
- `pnpm build:web` builds the web page into `dist/`, with everything it needs to work offline.
- `pnpm build:apk` builds the Android app on a laptop with Android Studio and `ANDROID_HOME` set. The file is `android/app/build/outputs/apk/release/app-release.apk`. It is for testers, not for Google Play. On Windows, run `pnpm exec expo prebuild --platform android --clean`, then `gradlew.bat assembleRelease` in the `android` folder.

### Publish from Replit

`.replit` already holds the commands, the port and the page headers, so nothing needs setting by hand.

1. The first time: open [replit.com/import](https://replit.com/import), choose **GitHub**, pick this repository and import the `main` branch. If Agent offers to change or migrate the code, decline. That costs credits and is not needed.
2. Press **Run**. It installs the packages and shows the app. Try one word.
3. For the online voice of typed words, add the secret `ELEVENLABS_API_KEY`. Never write the key in a file. Without it everything else works, and typed words use the device's voice.
4. Choose **Publish**, then **Autoscale**. The build and run commands are already filled in. Under **Adjust settings**, set **Max machines** to 1 and choose the smallest machine. Check that the secret is in the Publishing pane too, because the live app does not get the editor's secrets by itself.
5. Open the live link once on each tablet with internet and wait a minute. After that it also opens offline.
6. For a new version: pull `main` in Replit's **Git** pane, then **Publish** again. Close Sawti on the tablet and open it again to get it.

Stop the workflow when you finish. Edit and test on a laptop or in GitHub when you can, because Replit Agent uses the most credit. Autoscale sleeps when nobody opens the page. It has a small monthly fee and then charges for use.

## How we work

1. Update `main`, then create a branch for one small feature, such as `sentence-bar`.
2. Commit when it works, and check it in the browser's tablet view and on a real Android device.
3. Open a pull request into `main` and ask a teammate to look at it.

Never commit keys, passwords, or the names, photos or messages of people who use the app.
