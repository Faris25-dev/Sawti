# Sawti (صوتي): design, user-needs and code rules

> **Superseded:** This version 0.3 draft is not current guidance. Use [Sawti-design-and-code-rules-v0.9.pdf](Sawti-design-and-code-rules-v0.9.pdf), agreed on 28 December 2026.

Version 0.3, 25 December 2026. Draft for the team. **No speech therapist has reviewed it yet.**

Use this file when building Sawti, and give it to your coding assistant at the start of each session. If a rule and a feature idea conflict, follow the rule or change it here first.

**How to read the tags**

| Tag | Meaning |
|---|---|
| **[Decided]** | Faris decided it. |
| **[Source 1]** | Backed by the numbered source in section 9. |
| **[Video]** | Seen in one of the two videos the speech therapist sent. A good example, not clinical proof. |
| **[Proposal]** | Our suggestion. The team can change it. |
| **[Ask therapist]** | Needs a speech therapist's answer before we treat it as final. |

"Medical criteria" here means what the app must respect for the people who use it. It is not a diagnosis tool or a clinical protocol.

---

## 1. What we are building

- An Arabic communication app (AAC) for anyone who has difficulty speaking, children and adults. **[Decided]**
- A mobile app. Jordanian first, then Saudi, Egyptian and the rest. The demo is Jordanian only, and its speech must be accurate. **[Decided]**
- Core words, topic (fringe) words, clear symbols, typing, and full customization. **[Decided]**
- Not a chatbot, a game, a therapy course or a diagnosis tool. **[Proposal]**

**Sprint version [Proposal]:** one core board, 4 topic folders including feelings, speech, a sentence bar, typing, symbol editing, saving on the device.

**Not in the sprint [Proposal]:** accounts, cloud sync, therapist dashboard, payments, other dialects.

---

## 2. Rules that must never be broken

1. **The user can always say no, stop, and "it hurts".** These words stay on the main board and cannot be buried in a folder. People have a right to refuse, and to express feelings and opinions. **[Source 1]**
2. **The app never blocks or censors a message.** No removing words because an adult dislikes them, no "say please first", no locking the board as punishment. **[Source 1]**
3. **It works without internet.** The board, built-in words and saved changes all work in airplane mode. People should have working AAC at all times. **[Source 1; offline is our way of meeting it]**
4. **Words do not move by themselves.** No sorting by most used, no reshuffling after an edit or update. **[Source 3; Proposal]**
5. **The message belongs to the user.** The app never adds, changes or sends words on its own. Helpers can show how to use the board, but must not guide the user's hand to choose words: ASHA says facilitated communication should not be used. **[Source 6]**
6. **No test to get in.** Never ask for a diagnosis, a score or a "level" before showing the full board. **[Proposal]**
7. **Nothing leaves the phone without consent.** See section 6.
8. **No medical promises.** Never write "treats autism" or "makes your child speak". See section 6.

---

## 3. What the users need

Set the app up by **what a person can see, touch, understand and say**, not by diagnosis. There is no "autism mode". **[Proposal]** Two people with the same diagnosis may need opposite settings.

| Need | What the app does | Basis |
|---|---|---|
| Understands more than they can say | Offer opinions, questions and jokes, not only requests. A nonspeaking 3-year-old in the video used the board to say "This is boring". | Video, Source 1 |
| Learns by watching others | Each tap speaks at once, so a parent can say "أروح", tap it, then do the action. A meta-analysis of 88 people with developmental disabilities found a very large effect for programmes that include this kind of modelling. | Video, Source 4 |
| Finds a busy screen hard to search | Keep words of the same colour group together. In a small study of 12 young people with autism or Down syndrome, this made finding a symbol faster. | Source 2, 5 |
| Sensitive to sound or movement | No surprise sounds, flashing, autoplay or confetti. Volume and speed controls. Animation off by default. | Proposal, Ask therapist |
| Repeats words | Allow the same word any number of times. Never hide or limit it. | Video, Proposal |
| Lost speech as an adult, such as after a stroke | Few folder levels and few choices per screen. Allow personal photos, which people with aphasia tend to prefer over line drawings. | Source 2, 8 |
| Adult or teenager | A plain adult look with no cartoons and no childish voice. Same words and power as the child look. | Proposal |
| Shaky or imprecise touch | Big squares, clear gaps, an adjustable hold time, and an option to ignore accidental double taps. No action needs a swipe, a drag or two fingers. | Source 7, Proposal |
| Low vision | Strong contrast, larger text setting, screen-reader labels in Arabic. | Source 7 |
| Can read or write | Typing is one tap from the main board and speaks the same way. | Decided |
| Child used with a parent | Settings and editing sit behind an adult lock. Speaking never does. | Proposal |

**Parents often ask whether AAC stops a child from talking.** In a review of 27 well-controlled cases, none lost speech, 89% gained some and 11% did not change. The gains were modest. **[Source 9]** We can say "research has not found that it reduces speech". We cannot promise that it brings speech.

**Limits of the app:** it does not replace a speech therapist, and nobody should depend on it alone in an emergency. Offer a printable paper copy of the main board after the sprint, for when the phone is dead. **[Proposal]**

---

## 4. Screen and design rules

### 4.1 Layout

Right to left, top to bottom:

1. **Sentence bar:** the chosen symbols, plus **انطق** (speak), **تراجع** (undo last) and **مسح** (clear).
2. **Core board:** the same words in the same places.
3. **Folder row:** feelings, food, people, places. Then typing.

- Every topic page keeps the sentence bar and a **رجوع للوحة** button in the same place. **[Proposal]**
- Any word is at most **2 taps** from the main board: folder, then word. **[Proposal; Source 2 supports few levels]**
- After choosing a topic word, stay on that page. Do not jump back. **[Proposal, Ask therapist]**

### 4.2 Squares

| Item | Rule |
|---|---|
| Smallest touch area anywhere | 48 × 48 dp, with at least 8 dp between areas **[Source 7]** |
| Board square on a phone | At least 72 dp wide **[Proposal]** |
| Full board on a phone | 4 columns × 5 rows = 20 words **[Proposal, Ask therapist]** |
| Beginner board | Hide words, but leave the rest **where they are**, so nothing has to be relearned later **[Proposal, Ask therapist]** |
| Bigger squares | A separate setting. Warn the adult that it moves words. **[Proposal]** |
| Tablet | Same order and same relative positions, larger squares **[Proposal]** |

In one study, children picked symbols faster when the symbols stayed in one place. Those children had no disability, so treat this as good support, not proof. **[Source 3]**

### 4.3 Colour

The speech therapist's message suggests that simple is fine, and that colour, symbols and variety may be fine too. The wording can be read more than one way. **[Ask therapist]**

- Keep the page background plain.
- Give each word type one colour and keep that type **together in a group**.
- **Default: a white square with a coloured border.** A fully coloured background is an option, off by default. The research review advises against background colours for young children on small grids (under 24 squares), because they did not help and may distract. **[Source 2]**
- Colour never carries meaning alone. The symbol and word must be enough. **[Proposal]**

| Word type | Border colour [Proposal, Ask therapist] | Hex |
|---|---|---|
| People and pronouns | Amber | `#A86500` |
| Verbs | Green | `#2E7D32` |
| Describing words and feelings | Blue | `#1565C0` |
| Things and places | Brown | `#8D5524` |
| Questions | Purple | `#7B1FA2` |
| No, stop, pain | Red | `#C62828` |
| Social words | Pink | `#AD1457` |

Text contrast is at least 4.5:1, and borders and icons at least 3:1. **[Source 7]**

### 4.4 Symbols and text

- One clear idea per symbol. Word **below** the picture, always the same side. **[Proposal]**
- Offer three modes: picture and word, picture only, word only. **[Proposal; Source 2 suggests considering all three for adults]**
- The user's own photo can replace any symbol. **[Decided: changing symbols]**
- People, clothes, food and places should look familiar in Jordan. An Arabic symbol project found that dress and gender mattered to therapists. **[Source 10]**
- Use a clear Arabic font, at least 16 sp on squares, with no cut-off letters. Never shrink text to fit: allow two lines. **[Proposal]**
- Add diacritics only where a word could be misread. **[Proposal]**

### 4.5 Sound and feedback

- Tapping a word speaks it at once and adds it to the sentence bar. **[Video, Proposal]**
- A new tap stops the current sound and speaks the new word. Never queue up ten words. **[Proposal]**
- **انطق** speaks the whole sentence, and can be pressed again and again. The sentence stays until the user clears it. **[Proposal]**
- The pressed square shows a thick outline while it speaks, for people who cannot hear it. **[Proposal]**
- An adult can turn off speak-on-tap, for users who prefer to finish the sentence first. **[Proposal]**

### 4.6 Editing

- The adult lock is a simple gate (hold 3 seconds, then a PIN if one is set). A forgotten PIN must never block the board. **[Proposal]**
- An adult can change a word's text, picture, voice and position, or add and hide words. **[Decided: full customization]**
- **Hide** is the main action. **Delete** needs confirmation and has an undo. Built-in words can only be hidden. **[Proposal]**
- Hiding a word leaves an empty space. It does not pull other words into the gap. **[Proposal]**
- Hiding "لا", "خلص" or "بوجعني" shows a warning that explains why they matter. **[Proposal]**
- Save every change immediately. **[Proposal]**

### 4.7 Tips for adults

Short, in the adult area only, never over the board. **[Video, Proposal, Ask therapist]**

1. قول الكلمة، اضغطها، وبعدين اعملها.
2. استنّى شوي قبل ما تساعد.
3. رُد على كل رسالة، حتى لو الجواب لا.
4. لا تجبره يعيد أو يضغط.

---

## 5. Words and speech

### 5.1 First core board (draft)

Written by Claude, not a therapist. **[Proposal, Ask therapist]** Read each row right to left.

| 4 (left) | 3 | 2 | 1 (right) |
| --- | --- | --- | --- |
| ما بدي | بدي | إنت | أنا |
| شو | ما بحب | بحب | هاد |
| ألعب | أشرب | آكل | أروح |
| وين | كمان | ساعدني | أعطيني |
| بوجعني | خلص | آه | لا |

Before finalizing it, adjust the order so colours sit in groups (4.3), then freeze the positions.

**Feelings folder:** مبسوط، زعلان، خايف، تعبان، معصّب، ممل، حلو، مش عاجبني، بردان، مشوّب.

### 5.2 Wording rules

- Write what people in Jordan **say**: "بدي مي", not "أريد ماء". A Jordanian speaker checks every word. **[Decided: accuracy]**
- One meaning, many wordings. "Water" is one symbol: مي in Jordan, موية in Saudi Arabia, مية in Egypt. **[Decided: dialects]**
- Store masculine and feminine forms where they differ (تعبان / تعبانة), and let the user choose which one is used for them. Never guess it from a name. **[Proposal]**
- Do not translate English word lists directly. When one Arabic project compared lists, 38 of its top 100 words were nouns, against none in the English core list. **[Source 10]**
- Never "correct" the user's sentence. "بدي مي كمان" and "مي بدي" are both spoken as chosen. **[Proposal]**

### 5.3 Where the voice comes from [Proposal]

Use the first one available:

1. The family's own recording of that word.
2. Our recorded Jordanian voice (about 100 main words).
3. Audio generated in advance with a Jordanian computer voice, checked by a Jordanian listener, and stored in the app.
4. Online Jordanian computer voice, for typed text and new words, **only if the adult has agreed**.
5. The phone's own Arabic voice. It may not sound Jordanian, so tell the adult.

For a sentence, use one voice throughout if possible. If not, play the word recordings in order. **Pressing speak must never do nothing:** if there is no sound at all, show the sentence in large text.

Get written permission from anyone whose voice we record.

---

## 6. Privacy, safety and claims

This is a careful reading, not legal advice.

- **Treat everything as sensitive.** Jordan's data protection law (No. 24 of 2023) counts health data as sensitive. What someone says through the app can reveal their health. **[Source 11]**
- **Consent** must be explicit, documented, and specific about purpose and duration. For someone without legal capacity, it comes from a parent or legal guardian. **[Source 11]**
- **Online voice sends the user's words to another company, possibly outside Jordan.** Keep it off until an adult reads a clear explanation and agrees. The law restricts transfers abroad. **[Source 11, Proposal]**
- **Collect nothing in the sprint.** No accounts, analytics, ads or message history. Names and photos stay on the device. **[Proposal]**
- If we ever store data on a server, the law requires telling affected people within 24 hours of finding a breach, and the regulator within 72. **[Source 11]**
- **Testing:** get the user's or guardian's agreement, stop when the person wants to stop, and do not film faces or publish names without written permission. **[Proposal]**
- **Google Play:** health apps must complete a declaration and have a privacy policy. Unless the app is a regulated medical device, its description must say that it is not one and does not diagnose, treat, cure or prevent any condition. **[Source 12]** Google's rules for children's apps may also apply, and we have not reviewed them.

**We may say:** "وسيلة تواصل بديلة بالعربي", "بلهجتك".

**We may not say:** "علاج", "يعالج التوحد", "معتمد طبيًا", or "approved by therapists" until one has agreed in writing.

### Symbol licences

| Set | What we found | Use it? |
|---|---|---|
| Mulberry | CC BY-SA 4.0: commercial use allowed, with credit and share-alike **[Source 13]** | **Yes, start here.** No Arabic labels listed, so we write our own. |
| Tawasol | Its page says CC BY-SA 4.0 in one place and non-commercial in another **[Source 14]** | Only after Mada confirms in writing |
| ARASAAC | Listed as non-commercial **[Source 14]** | Not if we plan to charge |

Keep a `CREDITS.md` with the source and licence of every picture, font and recording. Never take images from Google search.

---

## 7. Code rules

### 7.1 Setup [Proposal]

- **Expo + TypeScript (strict)**, Android first. The sprint needs a live link, so also export a web version from the same code.
- **Expo SDK 58**, the current stable version (React Native 0.88, Node 22.13 or newer). **[Source 15]** SDK 59 is still a pre-release, so skip it. The old project moved to SDK 54 over Node warnings, so **check `node -v` first**.
- This assumes a rebuild. If the team keeps the old Sawti code, keep its SDK and folders at first, and apply 7.3 and 7.4 step by step.
- Do not upgrade the SDK during the sprint.
- Packages to start with: `expo-audio`, `expo-speech`, `expo-sqlite`, `expo-image-picker`, `expo-file-system`, `expo-localization`. Add others only when the team agrees.
- The old handoff's "no saving, no new packages" rule was for the old prototype. **It should not apply here**, because a communication board that forgets its words is not usable. Its "one step, then test" rule stays.

### 7.2 Folders

```text
src/
  data/        built-in words and layouts (no UI code)
  domain/      types and pure logic: sentence, wording, voice choice
  storage/     the only place that touches the database and files
  speech/      the only place that plays or generates sound
  components/  SymbolTile, SentenceBar, FolderRow
  screens/     Board, Topic, Typing, Edit, Settings
  theme/       colours, sizes, fonts
assets/        symbols, audio, fonts
```

### 7.3 Data shape

```ts
type Dialect = 'jo' | 'sa' | 'eg';
type WordType =
  | 'person' | 'verb' | 'describe' | 'thing'
  | 'question' | 'refuse' | 'social';

type Wording = {
  text: string;            // shown on the square: "تعبان"
  feminine?: string;       // only when different: "تعبانة"
  spoken?: string;         // only when the voice needs other spelling
  audio?: string;          // built-in recording
  feminineAudio?: string;
};

type SymbolItem = {
  id: string;              // stable, never reused: "water"
  type: WordType;
  image: string;
  wording: Partial<Record<Dialect, Wording>>;
  builtIn: boolean;
  protected?: boolean;     // لا، خلص، بوجعني: warn before hiding
};

type Placement = {         // position is data, never list order
  boardId: string;
  symbolId: string;
  row: number;
  column: number;          // 0 = right-most
  hidden: boolean;
};

type UserChange = {        // kept apart from built-in data
  profileId: string;
  symbolId: string;
  text?: string;
  image?: string;
  audio?: string;
};
```

### 7.4 Rules for every change

**Data**

1. Never use the Arabic word as an ID. Words change and repeat.
2. Keep user changes apart from built-in words, so an app update never overwrites them.
3. A missing dialect wording shows the Jordanian one and is marked in edit mode. It never crashes or shows a blank square.
4. Every database change has a version and a migration. Test it with old data.
5. Copy chosen photos into the app's own storage. Do not rely on the gallery link.

**Arabic and right to left**

6. Force right-to-left with `forcesRTL: true` in the `expo-localization` config. **[Source 15]** Check the web version separately.
7. Use `start` and `end`, never `left` and `right`.
8. No Arabic text inside components. Interface text lives in one file, words in `data/`.
9. In search, treat أ إ آ ا as the same letter, likewise ى/ي and ة/ه, and ignore diacritics. Never change the saved text.

**Speech**

10. Screens call only `speak(...)` and `stop()`. They never call a voice service directly.
11. Preload the main board's audio. Target: sound starts within 200 ms of a tap.
12. **No voice service key in the app or the repository.** Online speech goes through a small server that holds the key and does not log text.
13. If online speech takes over 2 seconds, use the next voice in 5.3.

**Accessibility**

14. Every button has an Arabic `accessibilityLabel` and a role.
15. Sizes and colours come from `theme/`. No loose numbers in screens.
16. Respect the phone's larger-text and reduced-motion settings.

**Safety and quality**

17. If editing, saving or the network fails, the board still speaks.
18. Never log what the user says, their name or their photos, even while debugging.
19. No `any`, no ignored type errors, no silent `catch`.
20. Test the logic in `domain/` automatically: sentence building, wording choice, voice order, and positions after an edit.

**Lessons from the old Sawti code [Proposal]**

These come from a review of the old code.

21. Keep one shared, saved store for symbols. Screens subscribe to it, so an edit shows on the board at once. Never copy the symbol list per user or read a plain array from a screen.
22. Speak `spoken` when it exists, otherwise the label. Always pass the user's dialect, never a generic `ar` voice without trying the options in 5.3 first.
23. Confirm deletion with our own in-app dialog, not `Alert.alert`, which does nothing in the web version.
24. Say `user` or `profile` in code and on screen, not `child`. Sawti is for all ages.
25. Check that أنا appears on the **right** of the first row, on Android and on the web.

### 7.5 Working with a coding assistant

- One small feature per request, and one commit per working feature.
- "No errors" does not mean it works. Try it on a real Android phone before the next step.
- Tell it: "Read `Sawti-design-and-code-rules.md` first. List any rule your change would break before you write code."
- Point it to the Expo docs for the SDK version this project uses. The old `AGENTS.md` points to SDK 54.
- Do not let it redesign other screens, add packages or move words without asking.

---

## 8. Done checklist

A build is ready to show a tester when all of these pass on a real phone:

- [ ] Airplane mode: open the app, build "بدي مي", and hear it.
- [ ] A Jordanian listener approved every built-in word.
- [ ] "لا", "خلص" and "بوجعني" are on the main board.
- [ ] Every word is within 2 taps, and no square is under 48 dp.
- [ ] Add, edit and hide a word, then close and reopen: changes are saved and no other word moved.
- [ ] Tapping quickly 20 times does not crash, freeze or build a queue of sounds.
- [ ] The adult lock stops editing but never stops speaking.
- [ ] It works on a small phone (360 dp wide) with the largest text setting.
- [ ] TalkBack reads every button in Arabic.
- [ ] A person can use it with the sound off, and with the screen in greyscale.
- [ ] No key, name, photo or message appears in the code or logs.
- [ ] Every picture, font and recording is in `CREDITS.md`.

### Questions for the speech therapist

Ready to send:

> مرحبا، كتبنا قواعد تصميم لتطبيق صوتي ومحتاجين رأيك قبل ما نبدأ البرمجة:
>
> 1. بالنسبة للواجهة: الأفضل بسيطة، ولا ملونة وفيها تنوع، ولا الاثنين مع بعض؟
> 2. كم مربع مناسب بالشاشة للمبتدئ؟ وهل 20 مربع كثير على الموبايل؟
> 3. للمبتدئ: نخفي بعض الكلمات ونترك الباقي بمكانه، ولا نكبّر المربعات؟
> 4. لون لكل نوع كلمة: في نظام ألوان معروف عندكم؟ وإطار ملون ولا خلفية ملونة؟
> 5. هاي أول 20 كلمة عنا. شو ناقص وشو زيادة؟
> 6. بعد اختيار كلمة من مجلد الأكل مثلًا، نضل بالمجلد ولا نرجع للوحة الرئيسية؟
> 7. الكلمة تنطق مع كل ضغطة، ولا بس لما تكتمل الجملة؟
> 8. شو لازم يختلف للكبار، مثلًا بعد الجلطة؟
> 9. في أصوات أو حركات أو ألوان لازم نتجنبها؟

Send the table in 5.1 with question 5.

---

## 9. Sources

Checked 25 December 2026. Some were read as summaries or stored copies, as noted.

1. National Joint Committee, [Communication Bill of Rights, 3rd edition](https://www.asha.org/njc/communication-bill-of-rights/) and its [practice guide](https://www.asha.org/siteassets/njc/njc-communication-bill-of-rights-guidance-for-advocacy-and-practice.pdf). Written for people with severe disabilities.
2. [Review of AAC display design research](https://pmc.ncbi.nlm.nih.gov/articles/PMC6436972). Most studies in it are small and lab-based, and the last part of the page was not read.
3. [Study of consistent symbol location, 2018](https://pubs.asha.org/doi/10.1044/2018_AJSLP-17-0129). The paper could not be opened, so this relies on [a published summary](https://stafford-casey.squarespace.com/blog/2018/12/aacademics-december2018).
4. [Meta-analysis of modelling with AAC](https://aac.psu.edu/2018/01/06/effects-of-interventions-with-aided-aac-input-a-meta-analysis). Summary page.
5. [Symbol grouping study in autism and Down syndrome](https://pmc.ncbi.nlm.nih.gov/articles/PMC7251596). 12 participants aged 12 to 20.
6. ASHA, [position on facilitated communication](https://www.asha.org/policy/PS2018-00352/). It does not apply to independent typing.
7. Google, [touch target size](https://support.google.com/accessibility/android/answer/7101858?hl=en-GB). W3C, [text contrast](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum) and [non-text contrast](https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast).
8. [Personalized images for people with aphasia, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8375495). Small sample, and about photo scenes rather than grids.
9. [Review of AAC and speech production](https://pure.psu.edu/en/publications/the-impact-of-augmentative-and-alternative-communication-interven/). Abstract only.
10. [Arabic core vocabulary and symbols for AAC users, 2015](https://aclanthology.org/W15-5116.pdf). Based in Qatar, not Jordan.
11. Jordan, [Personal Data Protection Law No. 24 of 2023, English text](https://www.modee.gov.jo/EBV4.0/Root_Storage/AR/11/PDP_Law_-_English_Version1.pdf), articles 2, 5, 15 and 20. Check the Arabic text before relying on it.
12. Google Play, [health app requirements](https://support.google.com/googleplay/android-developer/answer/16679511?hl=en).
13. [Mulberry symbols on Global Symbols](https://globalsymbols.com/symbolsets/mulberry?locale=en).
14. [Tawasol terms and conditions](https://tawasol.mada.org.qa/terms-and-conditions/?lang=en), which also lists the ARASAAC licence.
15. Expo, [current SDK](https://docs.expo.dev/versions/latest/index.md) and [localization guide](https://docs.expo.dev/guides/localization/).

**Videos from the speech therapist** (watched through frames and automatic captions, without audio):
[modelling the word "go"](https://www.youtube.com/shorts/_WWlnyQbC0k) and
["This is boring"](https://www.youtube.com/shorts/xLD_YZNGwdo).
