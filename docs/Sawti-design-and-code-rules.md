# Sawti (صوتي): design and code rules

Version 0.22, 1 January 2027. The team has agreed on these rules for now. They may still change, so always use the newest copy.

**For coding agents:** read this whole file before writing code. "Must" and "never" are strict. Rules have IDs, such as H1 or C5. If a task would break a rule, stop, name the rule's ID and ask before you write code. If something is not covered here, ask. Do not guess.

| Section | What it covers |
|---|---|
| 1 | What Sawti is, and what version 1 includes |
| 2 | Hard rules (H) |
| 3 | Screen and design (D) |
| 4 | Board sizes and words (W) |
| 5 | Behaviour (B) |
| 6 | Setup options (S) |
| 7 | Code (C) |
| 8 | Privacy, claims and licences (P) |
| 9 | Not decided yet: ask first |
| 10 | Done checklist |

---

## 1. Product

Sawti is an Arabic communication app (AAC) for children and adults who have difficulty speaking. The user taps symbols or types, and the app speaks for them in their dialect.

- **Platform:** a tablet app. Build and test in this order: Android tablets, iPad, then phones. There is also a web version for the live link.
- **Dialect:** Jordanian in version 1. Saudi and Egyptian come next, so wording is stored per dialect from the start.
- **Who version 1 is for:** people of any age who are building language with symbols and can touch a screen. It has quick phrases and photos for adults who lost speech, such as after a stroke, but not a full setup for them.
- **People:** the **user** communicates with the board. The **adult** (a parent or specialist) sets it up.

**In version 1:** main board, sentence bar, folders, quick phrases, body picture for pain, typing, speech, symbol editing, setup options, profiles, saving on the device, backup to a folder on the same device.

**Not in version 1:** AI that writes or rewrites what the user says, accounts, cloud sync, payments, analytics, switch or scanning access, other dialects, therapist dashboard, ready-made boards with more than 24 words, ready-made starting boards, saved sets of visible words, sharing a board, printing a board. Do not build these or add packages for them.

**Sawti is not** a chatbot, a game, a therapy course or a diagnosis tool.

---

## 2. Hard rules

- **H1. Urgent words are always on screen.** "لا", "خلص", "بوجعني" and "حمّام" stay on the main screen at every board size, never only in a folder. Only an adult can hide them, after a warning.
- **H2. Never block, censor or correct a message.** No forced polite words, no limit on repeats, no locking the board as punishment.
- **H3. It works offline.** The board, built-in words, speech and saved changes all work in airplane mode.
- **H4. Words never move by themselves.** No sorting by use and no reshuffling after an edit or update. Positions change only when an adult moves a word or changes the board size.
- **H5. The message belongs to the user.** The app never adds, changes, predicts or sends words on its own. It does not fix grammar or join words into a new sentence. An adult may tap words to show how, but the app never requires the user to copy.
- **H6. No test to get in.** Never ask for a diagnosis, score or level. There is no "autism mode": set the app up by what a person can see, touch, understand and say.
- **H7. Speaking is never locked.** The adult lock covers setup and editing only.
- **H8. Pressing speak never does nothing.** If no sound can play, show the sentence in large text.
- **H9. Nothing leaves the device without an adult's consent.**
- **H10. No medical claims** (section 8).

---

## 3. Screen and design

### 3.1 Main screen

Right to left. From top to bottom:

1. **Sentence bar:** chosen words, listener switch, and the buttons **انطق** (speak), **تراجع** (undo last) and **مسح** (clear).
2. **Board:** the grid of words.
3. **Urgent row:** only on small boards (section 4.1).
4. **Folder row:** أفعال، مشاعر ووصف، أشخاص، أماكن، أسئلة وجمل, then كتابة (typing).

- **D1.** The folder row holds at most 6 buttons. If there are more folders, show the first four, then **المزيد** (more), then typing.
- **D2.** Every folder page keeps the sentence bar and a **رجوع للوحة** (back to board) button in the same place.
- **D3.** Every built-in word that shows on the first screen of its folder is at most 2 taps from the main board: folder, then word. Folders under **المزيد** take 3, so the editor tells the adult when a folder will land there.
- **D4.** The whole board fits without scrolling, with the largest text setting, on every tablet and iPad size, in both orientations: from a short side of 600 dp (about 7 inches) to 1024 × 1366 dp (13 inches) and larger. Squares, pictures and text grow to fill the screen. Work the size out from the space available, never from a device name or a fixed width. A 360 dp wide phone comes after.

### 3.2 Squares and text

- **D5.** Every touch area is at least 48 × 48 dp, with at least 8 dp between areas. Board squares are at least 72 dp wide and 72 dp tall.
- **D6.** Each square shows one picture, with the word below it. Never cut off or shrink the word to fit. Allow two lines.
- **D7.** Use a clear Arabic font, at least 16 sp. Add diacritics only where a word could be misread.
- **D8.** Text contrast is at least 4.5:1. Borders and icons are at least 3:1.
- **D9.** Pictures of people, clothes, food and places look familiar in Jordan.
- **D10.** There is a child look and an adult look. The adult look has no cartoons. Both have the same words and features.

### 3.3 Colour

- **D11.** Plain page background. White squares with a coloured border. A fully coloured square is an option, off by default.
- **D12.** Colour shows the word type. Words of one type sit together. Colour is never the only clue.
- **D15.** An adult can change the look of one word's square: background, border colour and thickness, text colour, size and weight, and the text above or below the picture. Size, weight, place and thickness can also be set once for every word of the profile. A word's own look wins, then the profile's, then the colour of its type (D12). Offer only colours that stay readable together (D8). Bigger text stops before a word breaks or is cut off (D6). One button brings the original look back.

| Type in code | Words | Border |
|---|---|---|
| `person` | People and pronouns | `#8F7A00` dark yellow |
| `verb` | Verbs | `#2E7D32` green |
| `describe` | Describing, amount and place words, feelings | `#1565C0` blue |
| `thing` | Nouns: things and places | `#D35400` orange |
| `question` | Questions | `#7B1FA2` purple |
| `refuse` | No, not, stop, pain | `#C62828` red |
| `social` | Social words, yes, quick phrases | `#AD1457` pink |

### 3.4 Motion and sound

- **D13.** No surprise sounds, flashing, autoplay or confetti. Animation is off by default.
- **D14.** No action needs a swipe, a drag or two fingers. The only exception is a folder that an adult sets to scroll (W12). In the editor, dragging (W18) is a second way, never the only one.

---

## 4. Board sizes and words

### 4.1 Sizes

The adult has full control of the grid. These are the ready-made sizes. The adult can also build a custom size (W14).

| Words | Sideways, columns × rows | Upright, columns × rows | Urgent row |
|---|---|---|---|
| 2 | 2 × 1 | 2 × 1 | Yes |
| 4 | 2 × 2 | 2 × 2 | Yes |
| 6 | 3 × 2 | 2 × 3 | Yes |
| 12 | 4 × 3 | 3 × 4 | No, they are on the board |
| 16 | 4 × 4 | 4 × 4 | No, they are on the board |
| 24 (default) | 6 × 4 | 4 × 6 | No, they are on the board |

- **W1.** The urgent row shows لا، حمّام، خلص، بوجعني, in that order from the right.
- **W2.** Each profile has one size and one orientation. Every size and orientation keeps its own saved layout. Going back to an old size brings its layout back exactly.
- **W3.** Only an adult changes the size, after a preview. The app never changes it or suggests it.
- **W4.** Turning the device never rearranges the board. The profile is set to sideways or upright. A new profile starts sideways on a tablet and upright on a phone. Each orientation has its own starting layout.
- **W5.** To show fewer words, hide words and keep the size. A hidden word leaves an empty space, and no other word moves into it.
- **W6.** In every starting layout, "لا" is at the bottom right and "بوجعني" is at the bottom left, counting the urgent row. An adult can move them.

### 4.2 Main board, 24 words

The rows and columns in this table are for the **upright** board. The sideways board has the same words in the places shown in 4.3. Row 1 is the top. Column 1 is the **right-most**. The listener forms are used by rule B9.

| Row | Col | id | Word | Type | Woman | Group | Opens |
|---|---|---|---|---|---|---|---|
| 1 | 1 | `i` | أنا | person | | | |
| 1 | 2 | `you` | إنت | person | إنتِ | إنتو | |
| 1 | 3 | `this` | هاد | person | | | |
| 1 | 4 | `what` | شو | question | | | |
| 2 | 1 | `want` | بدي | verb | | | |
| 2 | 2 | `like` | بحب | verb | | | |
| 2 | 3 | `go` | أروح | verb | | | `places` |
| 2 | 4 | `where` | وين | question | | | |
| 3 | 1 | `eat` | آكل | verb | | | `food` |
| 3 | 2 | `drink` | أشرب | verb | | | `drinks` |
| 3 | 3 | `play` | ألعب | verb | | | `toys` |
| 3 | 4 | `more` | كمان | describe | | | |
| 4 | 1 | `give_me` | أعطيني | verb | | أعطوني | |
| 4 | 2 | `look` | شوف | verb | شوفي | شوفوا | |
| 4 | 3 | `open` | افتح | verb | افتحي | افتحوا | `openable` |
| 4 | 4 | `come` | تعال | verb | تعالي | تعالوا | |
| 5 | 1 | `help` | ساعدني | verb | ساعديني | ساعدوني | |
| 5 | 2 | `wait` | استنى | verb | استني | استنوا | |
| 5 | 3 | `toilet` | حمّام | thing | | | |
| 5 | 4 | `yes` | آه | social | | | |
| 6 | 1 | `no` | لا | refuse | | | |
| 6 | 2 | `not` | ما | refuse | | | |
| 6 | 3 | `stop` | خلص | refuse | | | |
| 6 | 4 | `hurts` | بوجعني | refuse | | | `body` |

"ما" goes before a verb, as in "ما بدي" and "ما بحب".

### 4.3 Other starting layouts

Row 1 is the top. The first word in each cell is the right-most square.

**Sideways, the tablet default**

| Size | Row 1 | Row 2 | Row 3 | Row 4 |
|---|---|---|---|---|
| 6 | أنا، إنت، كمان | بدي، أروح، ساعدني |  |  |
| 12 | أنا، إنت، كمان، ساعدني | بدي، أروح، آكل، أشرب | لا، حمّام، خلص، بوجعني |  |
| 24 | أنا، إنت، هاد، شو، وين، كمان | بدي، بحب، أروح، آكل، أشرب، ألعب | أعطيني، شوف، افتح، تعال، ساعدني، استنى | لا، ما، خلص، حمّام، آه، بوجعني |

Sizes 2, 4 and 16 are the same in both orientations.

**Upright**

| Size | Row 1 | Row 2 | Row 3 | Row 4 |
|---|---|---|---|---|
| 2 | بدي، كمان |  |  |  |
| 4 | بدي، أروح | ساعدني، كمان |  |  |
| 6 | أنا، إنت | بدي، أروح | ساعدني، كمان |  |
| 12 | أنا، إنت، كمان | بدي، أروح، ساعدني | آكل، أشرب، حمّام | لا، خلص، بوجعني |
| 16 | أنا، إنت، هاد، شو | بدي، بحب، أروح، وين | آكل، أشرب، ساعدني، كمان | لا، حمّام، خلص، بوجعني |

- **W7.** A main-board word that does not fit a smaller size is added at the end of a folder, so it is never lost: `person` words in `people`, `verb` words in `verbs`, `describe` words and "ما" in `feelings`, `question` words and "آه" in `phrases`.
- **W12.** A folder page can hold more words than the board size shows. By default it shows only the basic words: the first ones in the folder's list that fit on one screen. The adult area lists the rest as not shown. For each profile, an adult can choose which words show, or let the user reach the rest with a **التالي** (next) button or by scrolling. With **التالي**, a **السابق** (previous) button goes back, and both stay in the same place. Words keep their places on every screen.
- **W13.** The size list shows 12, 16 and 24 first, then **حجم مخصص** (custom size), then 2, 4 and 6 under **مربعات كبيرة** (large squares).
- **W14.** For a custom size, the adult chooses the columns and rows, such as 3 × 3 or 7 × 5. The most is 8 × 6 sideways or 6 × 8 upright. The ready-made sizes work on every tablet. For custom sizes, offer only those that fit the screen with squares of at least 72 × 72 dp and no scrolling (D4, D5), so a small tablet or a phone offers fewer.
- **W15.** A custom size starts from the largest ready-made size that fits inside it, lined up with the bottom row. "بوجعني" goes to the bottom left. Empty squares fill with the next words from table 4.2, in order. When all 24 words are used, the other squares stay empty for the adult to fill. The urgent row shows whenever any of the four urgent words is not on the board. If no ready-made size fits, fill from "بدي", then "كمان", then table 4.2.
- **W16.** In any size, the adult chooses the word in each square, and can add, move, swap, hide or leave a square empty. Each profile has its own grid.
- **W18.** In the editor, the adult can hold a square, drag it onto another and let go. The two words swap places, and no other word moves. On an empty square, the word just moves there. Outside the grid, nothing changes. It works on the main board and in every folder. On the user's own board, a long press never moves anything.

### 4.4 Folder pages, starting words

| Page id | Name | Words |
|---|---|---|
| `food` | الأكل | خبز، رز، جاج، بيض، جبنة، شوربة، تفاح، موز، شوكولاتة |
| `drinks` | المشروبات | مي، حليب، عصير، شاي |
| `verbs` | أفعال | آخذ، أحط، أقعد، أنام، أحكي، أسمع، أقرا، ألبس، أغسل، أطبخ، أرسم، أكتب |
| `feelings` | مشاعر ووصف | مبسوط، زعلان، خايف، تعبان، معصّب، ممل، حلو، مش، مش عاجبني، بردان، مشوّب، كبير، صغير |
| `people` | أشخاص | ماما، بابا، أخوي، أختي، تيتا، سيدو، صاحبي، المعلمة |
| `places` | أماكن | هون، هناك، البيت، المدرسة، الدكان، الحديقة، المستشفى |
| `toys` | ألعاب | طابة، عروسة، سيارة لعبة، مكعبات، دبدوب، بازل، فقاعات، بالون، مرجيحة، سحسيلة، بسكليت، موسيقى، ألوان |
| `openable` | شو نفتح؟ | الباب، الشباك، العلبة، التلفزيون، الشنطة، التلاجة |
| `phrases` | أسئلة وجمل | مين، متى، ليش، كيف, then the quick phrases |

**Quick phrases:** أعطيني وقت، ما فهمت، عيدها لو سمحت، مش هيك قصدي، بدي دواي، بدي أرتاح، احكي مع أهلي.

### 4.5 Word library

- **W19.** The library holds more than 1,400 everyday Jordanian words, by topic. They are on no board until an adult adds them, so a new profile still starts with the 24 words in 4.2. A word that is not in the library can be typed or added by the adult.
- **W20.** In the editor, **اختار كلمة موجودة** opens the topics. A search looks in all of them and also accepts the formal Arabic name, so "قطة" finds "بسة". The next word starts in the topic that was open last.
- **W21.** The pictures of the library words are first choices, and a specialist has not checked them yet. Several close words may share one. The adult can choose another picture (S11).

### 4.6 Wording

- **W8.** Write what people in Jordan say: "بدي مي", not "أريد ماء". Focus on words that differ between formal Arabic and the dialect, such as "أريد" and "بدي". A Jordanian speaker checks every built-in word and recording.
- **W17.** Use the verb people really say with each thing: أطبخ كيك، أرسم رسمة، أكتب الواجب. Never use a general "أعمل" for all of them. The ID `do` is retired and never used again.
- **W9.** One meaning is one symbol with one ID. Its wording changes by dialect: مي in Jordan, موية in Saudi Arabia, مية in Egypt.
- **W10.** Words and positions may still change after testing with users. Keep them in data files, never in components.
- **W11.** Once a layout is released, a new version never moves words for an existing profile unless the adult accepts it.

---

## 5. Behaviour

### 5.1 Tapping and speaking

- **B1.** Tapping a word speaks it at once and adds it to the sentence bar.
- **B2.** A new tap stops the current sound and speaks the new word. Never build a queue of sounds.
- **B3.** **انطق** speaks the chosen words exactly as they are, in order, and can be pressed again. The sentence stays until the user clears it.
- **B4.** The pressed square shows a thick outline while it speaks.
- **B5.** Typed text speaks the same way as symbols.

### 5.2 Words that open a page

- **B6.** "آكل", "أشرب", "أروح", "ألعب", "افتح" and "بوجعني" speak, join the sentence, and **then** open their page. Opening a page never cuts off the sound. These squares show a small folder mark. An adult can turn this off for any word in each profile, because some users cannot move between pages.
- **B20.** A folder button, and **المزيد**, says its name while it opens. The name does not join the sentence. A folder that an adult renamed says its new name. If the profile speaks only with **انطق**, folder buttons stay silent.
- **B7.** After a word is chosen in a folder, stay in that folder. A setting can return to the main board instead.

### 5.3 Speaker and listener

- **B8.** The **speaker** form changes words about the user: تعبان / تعبانة. It is set once per profile.
- **B9.** The **listener** switch beside the sentence bar has three choices: man, woman, group. It changes the text and voice of words said to someone: ساعدني / ساعديني / ساعدوني. Pictures and positions stay the same, and the last choice is kept.
- **B10.** Changing the listener affects the next words only. It never rewrites words already in the sentence.
- **B11.** Never guess either one from a name, photo or voice.

### 5.4 Pain

- **B12.** "بوجعني" opens a simple body picture, front and back. Closing it keeps "بوجعني" in the sentence.
- **B13.** Each body part speaks a full stored phrase, because the verb changes: "راسي بوجعني", but "إيدي بتوجعني". Never build these phrases in code.
- **B14.** Body parts: راسي، عيني، ذاني، سني، حلقي، صدري، بطني، ظهري، إيدي، رجلي. Then "شوي" or "كثير".
- **B15.** Never say what might be wrong or suggest a treatment.

### 5.5 Quick phrases

- **B16.** A quick phrase speaks in full with one tap and does not join the sentence bar. Users and adults can add their own: a typed sentence can be kept as a quick phrase from the typing page.

### 5.6 Voice order

- **B17.** Use the first voice available:
  1. The family's own recording.
  2. Our recorded Jordanian voice.
  3. Jordanian audio generated in advance and checked by a Jordanian listener and stored in the app.
  4. Online Jordanian voice, only if the adult has agreed.
  5. The device's Arabic voice. Tell the adult that it may not sound Jordanian.
- **B18.** **انطق** reads two words or more as one sentence, or word by word if the adult chose that for the profile. A whole sentence uses the online voice before voices 2 and 3, if the adult has agreed to it, with the same words in the same order (H5). If it does not answer in time (C19), or there is no internet, play the word recordings in order, in one voice if possible. A sentence with a family recording keeps the order in B17.
- **B21.** Every word, phrase and folder name that an adult writes gets a sound. If the app already has a sound that says the same text, use it. If not, and the adult has agreed to the online voice (P2), make it once after the adult stops typing and save it on the device, so it also plays without internet. If the adult has not agreed yet, ask beside the word. If it fails, say so and try again when the internet is back. The adult can hear any word in the word editor. These sounds are not in the backup, because the app makes them again.

### 5.7 Tips for adults

Shown only in the adult area, never over the board:

1. قول الكلمة، اضغطها، وبعدين اعملها.
2. استنّى شوي قبل ما تساعد.
3. رُد على كل رسالة، حتى لو الجواب لا.
4. لا تجبره يعيد أو يضغط.
5. لا تمسك إيده وتختار عنه.

---

## 6. Setup options

Options sit behind the adult lock: hold for 3 seconds, then a PIN if one is set. A forgotten PIN never blocks the board.

| Option | Choices | Default |
|---|---|---|
| Profiles | One board per user. Copy a profile as a start. | One profile |
| Folders | Any number: add, rename, reorder, hide, choose a picture | The pages in 4.4 |
| Words | Add, edit, hide, move | The words in 4.2 and 4.4 |
| Page a word opens | Any page, or none | `eat`, `drink`, `go`, `play`, `open`, `hurts` |
| Board size | 2, 4, 6, 12, 16, 24, or custom columns and rows | 24 |
| Word in each square | Any word, hidden, or empty | The layouts in section 4 |
| Orientation | Sideways, upright | Sideways on a tablet, upright on a phone |
| Urgent row | Shown, hidden | Shown |
| Folder with more words than fit | Basic words only, **التالي** button, scroll | Basic words only |
| After choosing a word | Stay in the folder, return to the board | Stay |
| Speak on | Every tap, only **انطق** | Every tap |
| **انطق** reads | Whole sentence, word by word | Whole sentence |
| Touch | On touch, after a hold, on release. Ignore double taps. | On touch |
| Square shows | Picture and word, picture only, word only | Picture and word |
| Square colour | Border, full colour | Border |
| Look | Child, adult | See section 9 |
| Sound | Volume, speed | Normal |
| Backup on this device | Off, or a folder the adult chooses | Off |

- **S1.** The app works well with no setup. Options are one short list with plain Arabic names.
- **S2.** An adult can change a word's text, picture, voice and position. A picture from the device's gallery can replace any default picture (S11).
- **S3.** **Hide** is the main action. **Delete** is only for words and folders the adult added. It asks first and can be undone. Built-in words and folders can only be hidden. On any page, also a built-in one, the adult can add words, move them, and take a word off the page. The word itself stays in the app, and this can be undone.
- **S4.** Hiding an urgent word, or the urgent row, first shows a warning that explains why it matters.
- **S5.** Moving a word is deliberate, and only in the adult area. There are two ways: turn on move mode, choose the word, choose its new place, confirm. Or drag it (W18).
- **S6.** Every change saves at once. Before a change of board size, save the old board and offer **رجّع اللوحة السابقة** (restore the previous board).
- **S7.** **Show all** reveals hidden words for a moment, so an adult can point to them. Then they hide again. The button is in the adult area, and the words show for one minute with a dashed border.
- **S8.** No option can remove **انطق**, make a touch area smaller than 48 dp, or mute the app without a visible sign.
- **S9.** **Backup on this device** keeps a copy that stays after the app is deleted. The adult chooses a folder once, such as one inside Documents. After that, the app updates the copy after every change. After the first edit, remind the adult once if backup is off.
- **S10.** On first open, offer **ابدأ من جديد** (start new) and **رجّع نسخة محفوظة** (restore a backup). Restoring is also in the adult area. The adult chooses the folder, sees the profile names and the backup date, then confirms. Restoring never replaces an existing profile without asking.
- **S11.** **صورة من المعرض** (picture from the gallery) is in the word editor and the folder editor. The adult chooses a picture, crops it to a square, sees a preview and saves. It replaces the default symbol in that profile only. The word, voice and position do not change. **رجّع الصورة الأصلية** (restore the original picture) brings the default back. **صور ثانية لهالكلمة** (other pictures for this word) shows more pictures for the same word, such as a red, a green and a yellow apple. One tap changes the picture, and the first one is the default.
- **S12.** The settings button is easy to find. A short press shows how to open it, and the button fills while it is held.
- **S13.** The adult can make a new page and fill it with words. **صفحة جديدة** is beside the list of pages, and under **بتفتح صفحة** in a word. A page made from a word opens from that word, and can also show with the folders under the board. The adult then chooses many words at once. An empty page never opens. The adult can rename or delete the page (S3).

---

## 7. Code

### 7.1 Setup

- Expo SDK 58, React Native, TypeScript in strict mode, Node 22.13 or newer. Check `node -v` first.
- Expo SDK 58 runs on iPadOS 16.4 or newer and Android 7 or newer. Set `ios.supportsTablet` to `true`, and do not raise these minimums.
- Read the Expo docs for the SDK version in `package.json`. Do not upgrade the SDK during the sprint.
- Allowed packages: `expo-audio`, `expo-speech`, `expo-sqlite`, `expo-image-picker`, `expo-file-system`, `expo-localization`. Ask before adding any other.

### 7.2 Folders

```text
src/
  data/        built-in words, pages, layouts, default settings (no UI code)
  domain/      types and pure logic: sentence, wording, voice choice, layout
  storage/     the only place that touches the database and files
  speech/      the only place that plays or generates sound
  components/  SymbolTile, SentenceBar, FolderRow, UrgentRow, ListenerSwitch
  screens/     Board, Page, Phrases, BodyMap, Typing, Edit, Settings
  theme/       colours, sizes, fonts
  strings/     all Arabic interface text
assets/        symbols, audio, fonts
```

### 7.3 Data model

```ts
type Dialect = 'jo' | 'sa' | 'eg';
type GridSize = {            // as seen on screen; limits in W14
  columns: number;
  rows: number;
};
type Orientation = 'upright' | 'sideways';
type WordType =
  | 'person' | 'verb' | 'describe' | 'thing'
  | 'question' | 'refuse' | 'social';

type Form = {
  text: string;              // shown on the square
  spoken?: string;           // only when the voice needs other spelling
  audio?: string;            // built-in recording
};

type Wording = {
  agreesWith: 'none' | 'speaker' | 'listener';
  base: Form;                // "ساعدني", "تعبان"
  feminine?: Form;           // "ساعديني", "تعبانة"
  plural?: Form;             // "ساعدوني"
};

type SymbolItem = {
  id: string;                // stable, never reused, never Arabic text
  type: WordType;
  image: string;
  wording: Partial<Record<Dialect, Wording>>;
  builtIn: boolean;
  urgent?: boolean;          // no, stop, hurts, toilet
};

type Phrase = {              // quick phrases and body-part phrases
  id: string;
  group: 'quick' | 'pain';
  image?: string;
  wording: Partial<Record<Dialect, Wording>>;
};

type Page = {                // the main board, or a folder
  id: string;
  profileId: string;
  title: string;
  image?: string;
  order: number;             // place in the folder row
  hidden: boolean;
  builtIn: boolean;
};

type Placement = {           // position is data, never list order
  profileId: string;
  pageId: string;
  gridSize: GridSize;
  orientation: Orientation;
  symbolId: string;
  row: number;               // 1 = top
  column: number;            // 1 = right-most
  hidden: boolean;
  opensPage?: string;        // page id
};

type UserChange = {          // kept apart from built-in words
  profileId: string;
  symbolId: string;
  text?: string;
  image?: string;
  audio?: string;
  style?: TileStyle;         // the look of its square (D15)
};

type Profile = {
  id: string;
  name: string;
  dialect: Dialect;
  speaker: 'masculine' | 'feminine';
  listener: 'man' | 'woman' | 'group';
  layoutVersion: number;
};

type ProfileSettings = {
  profileId: string;
  gridSize: GridSize;
  orientation: Orientation;
  urgentRow: boolean;
  folderOverflow: 'basic' | 'next' | 'scroll';
  afterWord: 'stay' | 'return';
  speakOn: 'everyTap' | 'speakButton';
  speakSentence: 'whole' | 'words'; // how انطق says a sentence (B18)
  touch: 'press' | 'hold' | 'release';
  ignoreDoubleTaps: boolean;
  labels: 'both' | 'picture' | 'word';
  fullColour: boolean;
  tileStyle: SharedStyle;    // the look of every square (D15)
  look: 'child' | 'adult';
  volume: number;
  speed: number;
};
```

### 7.4 Code rules

**Data**

- **C1.** Never use Arabic text as an ID.
- **C2.** Keep one shared, saved store. Screens subscribe to it, so an edit shows on the board at once. Never copy the symbol list per profile.
- **C3.** Keep user changes apart from built-in words, so an app update never overwrites them.
- **C4.** Pages, links, placements and settings are data, stored per profile. Never assume a fixed number of folders or a fixed grid.
- **C5.** Ready-made sizes live in one table: words, columns and rows. Draw every board from its columns and rows, so a custom size needs no new screen. Compare sizes by columns and rows, not by number of words.
- **C6.** Changing the size only changes which saved layout shows. It never deletes or rewrites another layout.
- **C7.** Every setting has a default in one file. If a setting is missing or broken, use the default and still open the board.
- **C8.** If a dialect wording is missing, show the Jordanian one and mark it in edit mode. If a feminine or plural form is missing, use `base`.
- **C9.** Every database change has a version and a migration, tested with old data.
- **C10.** Copy chosen pictures into the app's own storage and shrink large ones. Use the system picker in `expo-image-picker`, and do not ask for access to the whole gallery. If a picture is missing, show the default symbol.
- **C29.** The backup holds everything needed to restore: profiles, settings, layouts, added words, photos and recordings, with a format version. Write the new copy fully before removing the old one. If a backup fails, tell the adult and keep the app working. Use `Directory.pickDirectoryAsync` from `expo-file-system`. It does not work on the web, so hide backup there. On iPad, expect to lose access to the folder when the app closes. Show a **احفظ نسخة** (save a copy) button there, and remind the adult when changes are not in the backup.
- **C30.** Set `android.allowBackup` to `false` in the app config. Otherwise Android copies the app's data to the adult's Google account.

**Arabic and right to left**

- **C11.** Force right-to-left with `forcesRTL: true` in the `expo-localization` config. Check the web version separately.
- **C12.** Use `start` and `end`, never `left` and `right`.
- **C13.** No Arabic text inside components. Interface text lives in `strings/`, words in `data/`. The interface is Arabic only.
- **C14.** In search, treat أ إ آ ا as one letter, also ى/ي and ة/ه, and ignore diacritics. Never change the saved text.

**Speech**

- **C15.** Screens call only `speak(...)` and `stop()`. They never call a voice service directly. Always pass the profile's dialect, not a generic Arabic voice.
- **C16.** Choose the wording in one function in `domain/`, from dialect, speaker and listener. Speak `spoken` when it exists, otherwise `text`.
- **C17.** Preload the main board's audio. Sound starts within 200 ms of a tap.
- **C18.** Never put a voice service key in the app or the repository. Online speech goes through a small server that holds the key and does not log text.
- **C19.** If online speech takes more than 2 seconds, use the next voice in B17.

**Accessibility**

- **C20.** Every button has an Arabic `accessibilityLabel` and a role.
- **C21.** Sizes and colours come from `theme/`. No loose numbers in screens.
- **C22.** Respect the device's larger-text and reduced-motion settings.

**Quality**

- **C23.** If editing, saving or the network fails, the board still speaks.
- **C24.** Never log what the user says, their name or their photos.
- **C25.** No `any`, no ignored type errors, no silent `catch`.
- **C26.** Test `domain/` automatically: sentence building, wording choice in all forms, voice order, and positions after an edit or a size change.
- **C27.** Ask for confirmation with an in-app dialog, never `Alert.alert`, which does nothing on the web.
- **C28.** Say `user` or `profile` in code and on screen, never `child`, except for the child look.

### 7.5 How to work

1. Build one small feature at a time, on its own branch.
2. Before coding, list the rule IDs the feature touches.
3. Do not redesign other screens, add packages or move words without asking.
4. "No errors" does not mean it works. Check every screen at the tablet sizes in the done checklist with the browser's device view. Test touch, sound, saving, gallery pictures and backup on a real Android device before the next feature. A phone is enough for this. Try each version on a real tablet before giving it to testers.

---

## 8. Privacy, claims and licences

- **P1.** Collect nothing: no accounts, analytics, ads or message history. Names, photos and recordings stay on the device.
- **P2.** Online voice sends words to another company. Keep it off until an adult reads a clear explanation and agrees. Consent must be explicit and saved, and say what it is for and how long it lasts. A parent or legal guardian gives it for someone who cannot legally agree.
- **P3.** Treat everything the user says as private health information.
- **P4.** Never commit keys, passwords, or the names, photos or messages of people who use the app.
- **P5.** Get written permission from anyone whose voice is recorded.
- **P6.** Never write that Sawti treats, cures or diagnoses anything, or that it makes someone speak. Never use "علاج", "يعالج التوحد" or "معتمد طبيًا". You may say "وسيلة تواصل بديلة بالعربي" and "بلهجتك".
- **P7.** Never write that Sawti is approved by ASHA, therapists or doctors, and never name a therapist. No one has approved it.
- **P8.** Never write that Sawti is the first or only Arabic app of its kind, that it suits everyone who cannot speak, or that it can be relied on alone in an emergency. Version 1 needs touch, so do not offer it to people who cannot touch a screen reliably.
- **P9.** The app store description must say that Sawti is not a medical device and does not diagnose, treat, cure or prevent any condition. It also needs a privacy policy, and Google Play needs its health apps declaration.
- **P10.** Never copy symbols, word files or layouts from other apps, and never take pictures from Google search.
- **P11.** List the source and licence of every picture, font and recording in `CREDITS.md`.
- **P12.** Before testing, get the user's or guardian's agreement. Stop when the user wants to stop. No filming faces or publishing names without written permission.
- **P13.** Before the first backup, tell the adult that the folder holds names, photos and recordings, and that anyone who can use the device can open it.

| Symbol set | Use it? |
|---|---|
| Mulberry | Yes. CC BY-SA 4.0: give credit, and share edited symbols under the same licence. |
| Tawasol | Not yet. Its licence terms conflict, so Mada must confirm in writing first. |
| ARASAAC | Only while Sawti is free, with credit. Replace these pictures or get permission before charging. |
| PCS | No. It belongs to Tobii Dynavox. |

The main word list uses the Universal Core from the University of North Carolina as a reference (CC BY 4.0). Credit it in `CREDITS.md`.

---

## 9. Not decided yet

Do not choose an answer to these in code. Ask before building the part they affect.

1. How "بوجعني" covers pain in a private area, in plain and respectful words.
2. Which look, child or adult, a new profile starts with.

---

## 10. Done checklist

A build is ready for a tester when all of these pass. Check sizes and layout in the browser's device view, and everything else on a real Android device. Repeat on an iPad before giving it to iPad testers.

**Speaking**

- [ ] In airplane mode, open the app, build "بدي مي" and hear it.
- [ ] A Jordanian speaker approved every built-in word and recording.
- [ ] Tapping quickly 20 times does not crash, freeze or build a queue of sounds.
- [ ] "آكل" speaks in full, then opens food. "أشرب" opens drinks. "أروح" opens places. "ألعب" opens toys. "افتح" opens things to open.
- [ ] With page opening turned off for "أروح", it speaks and the main board stays open.
- [ ] "أنا، بدي، أروح، البيت" is spoken exactly as chosen, with no word added or changed.
- [ ] "بوجعني" speaks, then opens the body picture, and "إيدي بتوجعني" is said correctly.
- [ ] A quick phrase speaks with one tap.
- [ ] Switching the listener changes "ساعدني" to "ساعديني" in text and voice, and nothing moves.

**Board**

- [ ] أنا is on the right of the first row, on Android, on iPad and on the web.
- [ ] All six ready-made sizes, and custom sizes 1 × 1, 3 × 3 and 5 × 4, open at 600 × 960, 744 × 1133, 800 × 1280 and 1024 × 1366 dp, sideways and upright, with the largest text, without scrolling, and with the four urgent words on screen.
- [ ] Every touch area is at least 48 dp, and every word on the first screen of a folder is within 2 taps.
- [ ] At size 4, the food folder shows 4 basic words. With **التالي** turned on, the other 5 can be reached and every word keeps its place.
- [ ] Build a 3 × 3 board, swap two words and leave one square empty. After reopening the app it is the same, and other profiles did not change.
- [ ] Going from 24 to 4 and back to 24 puts every word back in its place.
- [ ] Turning the device does not rearrange the board.

**Setup**

- [ ] Add, edit and hide a word, then reopen the app: changes are saved and no other word moved.
- [ ] Add two folders, rename one and hide one: other profiles did not change.
- [ ] With 8 folders, المزيد appears, and every button is still at least 48 dp.
- [ ] The adult lock stops editing but never stops speaking.
- [ ] Replace the picture of "خبز" from the gallery, then reopen the app: the new picture shows, the word, voice and position did not change, and other profiles still have the default.
- [ ] Choose a backup folder, edit a word and add a photo, delete the app and install it again: restoring brings back every profile, word, photo, recording and position.

**Access and privacy**

- [ ] TalkBack on Android and VoiceOver on iPad read every button in Arabic.
- [ ] The app can be used with the sound off, and with the screen in greyscale.
- [ ] No key, name, photo or message appears in the code or logs.
- [ ] Every picture, font and recording is in `CREDITS.md`.
