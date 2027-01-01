# How screens use saved data and speech

For Jana, Faris and Replit Agent. Hashim owns the code behind these calls. Ask him if something is missing, and do not change `domain/`, `storage/` or `speech/`.

```ts
import { sawti, useSawti } from '../storage/sawti';
import { speak, stop } from '../speech/speech';
```

`useSawti()` gives the current state, and the screen redraws when it changes. `sawti` has the methods that change it. Every change shows at once and is saved on the device.

## Board, Page, Phrases and BodyMap screens (Jana)

```tsx
const { board, settings, profile, onlineVoiceAllowed } = useSawti();
```

| You need | Use |
|---|---|
| Columns and rows | `board.grid` |
| The squares | `board.squares`: `{ row, column, word }`. Column 1 is the right-most. A place with no square stays empty |
| Text and picture | `word.text`, `word.image`. If `word.image` starts with `media:` or `data:`, use `fileUri(word.image)` from `../storage/files`. If that is `null`, show the word's default picture |
| Hidden words | `word.hidden` is true: leave the space empty (W5) |
| Urgent row | `board.urgentRow`, right to left. Empty means do not show it |
| Folder row | `board.folders.shown`, then **المزيد** if `board.folders.more` has pages, then typing |
| Page a word opens | `word.opensPage`, or `null`. Open it after calling `speak` (B6) |
| A folder page | `sawti.page('food')`: `screens` is one list of squares for each screen (W12) |
| Quick phrases | `quickPhrases`. Pain phrases: `painPhrases` |
| Listener switch | `sawti.updateProfile({ listener: 'woman' })` |

Say one word, or the whole sentence:

```ts
void speak(
  {
    words: [word], // or every word in the sentence bar, in order
    dialect: profile.dialect,
    voice: voiceFor(profile), // from speech/speech: girl or boy
    volume: settings.volume,
    speed: settings.speed,
    onlineAllowed: onlineVoiceAllowed,
  },
  { onStart, onEnd, onError }, // onError: show the sentence in large text (H8)
);
```

Keep the whole `word` in the sentence bar, not only its text. That way the recordings play, and changing the listener does not rewrite words already chosen (B10). `speak('typed text', callbacks)` is only for typing.

## Edit and Settings screens (Faris)

| The adult does | Call |
|---|---|
| Changes any option | `sawti.updateSettings({ labels: 'word' })` |
| Chooses a ready-made size | `sawti.updateSettings({ gridSize: readyMadeGrid(12, settings.orientation) })` from `domain/grid` |
| Chooses a custom size | Limits: `largestGridThatFits(boardArea, orientation)` from `domain/grid` |
| Taps **رجّع اللوحة السابقة** | `sawti.restorePreviousBoard()`. Show it when `canRestoreBoard` |
| Moves, places, hides or clears a square | `sawti.editBoard((words) => moveWord(words, 'go', { row: 1, column: 2 }, settings.gridSize))`. Also `placeWord`, `setWordHidden`, `clearSquare` and `setOpensPage` in `domain/layoutEditing` |
| Hides an urgent word | First check `hidesUrgentWord(before, after)` and show the warning (S4) |
| Changes a word | `sawti.changeWord('bread', { text, image, audio })`. `null` brings the original back |
| Adds a word | `const id = await sawti.addWord({ text, type, image })`, then `editBoard` or `editFolder` |
| Deletes an added word | `const undo = await sawti.deleteWord(id)`. Call `undo()` to bring it back |
| Edits folders | `addPage` (with `inFolderRow: false` for a page that only a word opens), `changePage`, `reorderPages`, `deletePage`, and `editFolder` with `addToFolder` or `moveInFolder` from `domain/folders` |
| Edits quick phrases | `addPhrase`, `changePhrase`, `deletePhrase` |
| Manages profiles | `profiles`, `addProfile`, `copyProfile`, `openProfile`, `deleteProfile`, `updateProfile` |
| Searches | `matchesSearch(word.text, query)` from `domain/search` |
| Chooses from every word | `sawti.words()` |
| Sees every folder, with hidden ones | `sawti.pages()` |
| Sees what was changed in a word | `sawti.wordChange('bread')`, to offer the original again |
| Looks at a size before choosing it | `sawti.previewBoard({ gridSize })`. It saves nothing |

**A picture from the gallery**

```ts
const result = await ImagePicker.launchImageLibraryAsync({
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.5,
});
if (!result.canceled) {
  const image = await sawti.keepFile(result.assets[0].uri);
  await sawti.changeWord('bread', { image });
}
```

**The family's voice:** `useWordRecorder()` in `speech/useWordRecorder` has `start()` and `stop()`. Save the result of `stop()` as `audio` with `changeWord`.

**Backup:** the state is in `backup`. Hide all of it when `backup.supported` is false (web).

| Button | Call |
|---|---|
| Choose a folder. On iPad, **احفظ نسخة** | `sawti.chooseBackupFolder()`. Show the note in P13 before the first one |
| Turn backup off | `sawti.turnOffBackup()` |
| Restore | `const found = await sawti.readBackup()`. It is `null` if the adult cancelled. If `found.result === 'found'`, show the profile names and `found.backup.savedAt`, and confirm. Then `sawti.restoreBackup(found.backup, found.folderUri, 'keepBoth')`. Use `'replace'` only if the adult chose it |
| Messages | `backup.failed`, `backup.waiting` (changes not saved yet), `backup.remind` (show once, then `sawti.dismissBackupReminder()`) |

`firstOpen` is true on the very first open: offer **ابدأ من جديد** and **رجّع نسخة محفوظة**. `saveFailed` means the last change is on screen but not saved: tell the adult.

## Folder words, pages and phrases (Faris)

| File in `data/` | What it has |
|---|---|
| `mainBoard.ts` | The 24 main words, and the page each one opens (`opensPage`) |
| `folderWords.ts` | The words on the folder pages |
| `pages.ts` | The folders and the order of their words |
| `libraryWords.ts` | Extra words with pictures. They are on no page until an adult adds them in the editor |
| `library/` | The big word library, one file for each group of topics. Each word has its ID and its spelling with diacritics. `find` holds other names to search for |
| `bodyParts.ts` | The body page and its full sentences |

`domain/catalogue.ts` joins them. To add a word: add it to `folderWords.ts`, put its ID at the end of its page in `pages.ts`, save its picture as `assets/symbols/<word id>.png`, and add that picture to `components/symbolPictures.ts` and `CREDITS.md`. `pnpm test` finds a missing one.

- To add a library word, add one line to its topic in `library/`, save its picture in `assets/symbols/library/`, and add that picture to `components/libraryPictures.ts` and `CREDITS.md`. The square shows the word without diacritics, so write `text` only when a mark must show.
- The other pictures an adult can choose for a word are listed in `data/pictureChoices.ts`, with their files in `components/choicePictures.ts` and `CREDITS.md`. A profile saves the picture's ID, so never rename or remove one.
- Page IDs must be the ones in section 4.4, such as `food` and `people`.
- `food`, `drinks`, `toys` and `openable` have `inFolderRow: false`, because only a word opens them.
- After a release, add new words only at the end of a page, so no word moves (W11).

## Online Jordanian voice (Faris)

The app never calls the voice company. It calls our small server in `server/`, which holds the key and does not save the text (C18). One server gives both the web page and the voice:

| File | What it does |
|---|---|
| `server/start.mjs` | Starts everything: `node server/start.mjs` |
| `server/voiceApi.mjs` | `POST /api/sounds` with `{ text, voice }` answers with a link that starts to play while the rest is still made. `GET /api/voice` says if the key is there |
| `src/speech/onlineVoice.ts` | The app's side, connected once in `App.tsx` |
| `src/speech/soundMaker.ts` | Makes and saves a sound for each word an adult writes (B21) |

- `ELEVENLABS_API_KEY` goes in the server's secrets, never in a file. Without it, typed words use the device's voice.
- `CHARACTERS_PER_DAY` stops a surprise bill. It is 2000 unless you change it.
- Run only one machine. It keeps each sound in memory for five minutes, and another machine would not have it.
- For the Android and iPad apps, set `EXPO_PUBLIC_VOICE_SERVER=https://<the live link>` before the build.

`speak` already does the rest: it asks the server only after an adult agreed (`sawti.allowOnlineVoice`). Then a sentence of two words or more is read as one by the server (B18), and its word sounds play if the answer takes more than 2 seconds. A single word uses its own sound first.

Sounds that are made in advance and checked by a Jordanian listener are better, because they work offline. Put them in `assets/audio/generated/girl/jo/` and `assets/audio/generated/boy/jo/`, named like the recordings below, then run `pnpm audio:index`. When a word sounds wrong, change its spelling in `src/data/pronunciation.ts` and make its sound again.

## Recordings

Name each file `<word id>.<form>.m4a`, such as `help.base.m4a`, `help.feminine.m4a` and `help.plural.m4a`. Put it in `assets/audio/recorded/jo/`, then run `pnpm audio:index`. `pnpm audio:missing` lists what is left.
