# Rules for coding assistants

1. Read `docs/Sawti-design-and-code-rules-v0.9.pdf` before writing code. The Markdown file is a text companion; if the files differ, the PDF is canonical. List any rule your change would break before you start.
2. Expo changes between versions. Once `package.json` exists, check its Expo SDK version and read the docs for that exact version at https://docs.expo.dev/versions/ before writing Expo code.
3. Build one small feature at a time, on its own branch.
4. Do not redesign other screens, add packages or move words on the board without asking.
5. Never commit keys, passwords, or the names, photos or messages of people who use the app.
6. The old prototype is on the `Faris` branch. Use it as a reference only, and do not merge it.
