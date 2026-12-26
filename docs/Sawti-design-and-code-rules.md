# Sawti (صوتي): design, user-needs and code rules

Version 0.7, 26 December 2026. Draft for the team. **Not approved by any therapist.** A speech therapist commented on version 0.3, with help from AI. Versions 0.5 to 0.7 add voice-note feedback that Faris passed on. All of it is early input on a draft, not an endorsement of Sawti.

Use this file when building Sawti, and give it to your coding assistant at the start of each session. If a rule and a feature idea conflict, follow the rule or change it here first.

**How to read the tags**

| Tag | Meaning |
|---|---|
| **[Decided]** | Faris decided it. |
| **[Source 1]** | Backed by the numbered source in section 10. |
| **[Video]** | Seen in one of the two videos the speech therapist sent. A good example, not clinical proof. |
| **[Proposal]** | Our suggestion. The team can change it. |
| **[Therapist]** | From the therapist's comments on version 0.3, which were written with AI help. Input, not approval. |
| **[Voice notes]** | From voice notes Faris passed on, 26 December. We read a dictated transcript, and the speaker is not confirmed. Newer than the written comments, so they win where the two differ. |
| **[Ask therapist]** | Needs a speech therapist's answer before we treat it as final. |

"Medical criteria" here means what the app must respect for the people who use it. It is not a diagnosis tool or a clinical protocol.

---

## 1. What we are building

- An Arabic communication app (AAC) for anyone who has difficulty speaking, children and adults. **[Decided]**
- A mobile app. Jordanian first, then Saudi, Egyptian and the rest. The demo is Jordanian only, and its speech must be accurate. **[Decided]**
- Core words, topic (fringe) words, clear symbols, typing, and full customization. **[Decided]**
- Not a chatbot, a game, a therapy course or a diagnosis tool. **[Proposal]**

**Who the first version is for [Therapist, Proposal; Faris to confirm]:** people of any age who are building language with symbols and can touch a screen. "Everyone who has difficulty speaking" stays the long-term goal, but one board does not suit everyone:

| Group | What they often need | When |
|---|---|---|
| Building language with symbols | Core board, folders, modelling | **First version** |
| Adults with aphasia, such as after a stroke | Ready phrases, personal photos, topics, written keywords | First version has a small phrases page and photos. A full adult setup comes later. |
| People with significant motor difficulties | Switch or scanning access | Later. Say clearly that the first version needs touch. |

**Sprint version [Proposal]:** one core board, 6 topic pages (verbs, food, drinks, feelings and describing, people, places), a page for questions and quick phrases, a body picture for pain, speech, a sentence bar, typing, symbol editing, the setup options marked "Sprint" in 4.10, saving on the device.

**Not in the sprint [Proposal]:** switch or scanning access, accounts, cloud sync, therapist dashboard, payments, other dialects.

---

## 2. Rules that must never be broken

1. **The user can always say no, stop, "it hurts" and "toilet".** These words stay on the main screen at every board size (4.2) and cannot be buried in a folder. People have a right to refuse, and to express feelings and opinions. **[Source 1; toilet: Therapist]**
2. **The app never blocks or censors a message.** No removing words because an adult dislikes them, no "say please first", no locking the board as punishment. **[Source 1]**
3. **It works without internet.** The board, built-in words and saved changes all work in airplane mode. People should have working AAC at all times. **[Source 1; offline is our way of meeting it]**
4. **Words do not move by themselves.** No sorting by most used, no reshuffling after an edit or update. Choosing another board size is the one planned exception, and only an adult can do it (4.2). Positions are frozen only **after** a few real users have tried them (5.1). **[Source 3; Therapist]**
5. **The message belongs to the user.** The app never adds, changes or sends words on its own.
   - **Encouraged:** modelling. The helper taps words on the board while talking, and does not require the user to copy. **[Therapist, Source 17]**
   - **Not allowed:** choosing words for the user, or moving their hand to a word. ASHA says facilitated communication should not be used. **[Source 6]**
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
| Sensitive to sound or movement | No surprise sounds, flashing, autoplay or confetti. Volume and speed controls. Animation off by default. No blanket ban: adjust for each person. | Therapist |
| Repeats words | Allow the same word any number of times. Never hide or limit it. | Video, Proposal |
| Lost speech as an adult, such as after a stroke | Few folder levels and few choices per screen. Ready phrases, topics and written keywords. Personal photos, which people with aphasia tend to prefer over line drawings. | Source 2, 8, Therapist |
| Adult or teenager | A plain adult look with no cartoons and no childish voice. Same words and power as the child look. | Therapist, Proposal |
| Shaky or imprecise touch | Big squares, clear gaps, an adjustable hold time, and an option to ignore accidental double taps. No action needs a swipe, a drag or two fingers. | Source 7, Proposal |
| Cannot touch reliably | Switch or scanning access. **Not in the first version**, so do not offer Sawti as a solution for this yet. | Therapist |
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
3. **Folder row:** verbs, feelings and describing words, people, places, questions and quick phrases. Then typing. Six buttons fit at 48 dp each on a 360 dp phone. A specialist can have any number of folders: when they do not all fit, the row shows the first four, then **المزيد** (more), then typing.

- Every topic page keeps the sentence bar and a **رجوع للوحة** button in the same place. **[Proposal]**
- **Some words open their own page. [Voice notes]** "آكل" speaks, joins the sentence, then opens food. "أشرب" does the same and opens drinks. These squares carry a small folder mark, so the change is expected. An adult can turn the opening off. **[Mark and setting: Proposal]**
- Any built-in word is at most **2 taps** from the main board: folder, then word. Words in folders under **المزيد** take 3, so the editor says so. **[Proposal; Source 2 supports few levels]**
- After choosing a topic word, stay on that page by default. A setting returns to the main board automatically. **[Therapist]**

### 4.2 Squares

| Item | Rule |
|---|---|
| Smallest touch area anywhere | 48 × 48 dp, with at least 8 dp between areas **[Source 7]** |
| Board square on a phone | At least 72 dp wide **[Proposal]** |
| Board sizes | 2, 4, 6, 12, 16 or 24 words, chosen for each user **[Voice notes; 24: Therapist]** |
| Full board on a phone | 4 columns × 6 rows = 24 words. This is the starting size. **[Therapist suggested testing it]** |
| Right number for a person | There is no single right number. It depends on vision, motor and language skills. **[Therapist]** |
| Beginner board | Hide words, but leave the rest **where they are**, so nothing has to be relearned later **[Therapist]** |
| Tablet | Same order and same relative positions, larger squares **[Proposal]** |

In one study, children picked symbols faster when the symbols stayed in one place. Those children had no disability, so treat this as good support, not proof. **[Source 3]**

**Board sizes [Voice notes]**

| Words | Columns × rows, phone upright | Good to try when |
|---|---|---|
| 2 | 2 × 1 | Very large squares are needed, or a choice between two words |
| 4 | 2 × 2 | Large squares are needed for sight or touch |
| 6 | 2 × 3 | Same, with room for short sentences |
| 12 | 3 × 4 | Medium squares |
| 16 | 4 × 4 | Close to the full board, a little larger |
| 24 | 4 × 6 | Most words with the least searching through folders |

The "good to try when" column is ours. **[Proposal, Ask therapist]** TD Snap's core board also offers 2, 4, 6, 12 and 16, so these sizes are already in use. **[Source 18]** We found no study that says which size is best. Fewer squares are easier to hit, but mean more folders to search. **[Source 24]**

**How words keep their places when the size changes [Proposal, Ask therapist]**

A word cannot stay at the exact same spot when the squares change size. So:

1. **Pick the size by sight and touch, not by how many words someone knows.** To show fewer words, hide them and keep the size. That way nothing moves.
2. **Keep the same map at every size:** people at the top right, "بدي" below "أنا" when both are shown, and "لا" at the bottom right. "بوجعني" is always at the bottom left.
3. **Each size remembers its own layout** for each user. Going back to an old size brings back the old board exactly.
4. **Only an adult changes the size**, after seeing a preview of what moves. The app never changes it by itself, or suggests it as a level to pass.
5. **Turning the phone does not rearrange the board.** Each profile is set to upright or sideways. Sideways swaps the shape, so 2 × 3 becomes 3 × 2, and counts as its own layout.

**Urgent words on small boards.** With 2, 4 or 6 squares there is no room for "لا", "حمّام", "خلص" and "بوجعني" on the board, so they sit in a thin row under it. The specialist can hide that row for a user, after the same warning as in 4.6. **[Proposal, Ask therapist]**

### 4.3 Colour

**Simple, with colour that has a purpose. [Therapist]**

- Keep the page background plain.
- Give each word type one colour and keep that type **together in a group**.
- **Default: a white square with a coloured border.** A fully coloured background is an option, off by default. The research review advises against background colours for young children on small grids (under 24 squares), because they did not help and may distract. The therapist also chose borders. **[Source 2, Therapist]**
- Colour never carries meaning alone. The symbol and word must be enough. **[Proposal]**

The colours follow the **modified Fitzgerald Key**, a common AAC colour system, so therapists will recognize them. **[Therapist, Source 16]** We darkened them so the borders are visible on white, and merged some of its smaller groups. **[Proposal]**

| Word type | Border colour | Hex |
|---|---|---|
| People and pronouns | Dark yellow | `#8F7A00` |
| Verbs | Green | `#2E7D32` |
| Describing, amount and place words, feelings | Blue | `#1565C0` |
| Nouns: things and places | Orange | `#D35400` |
| Questions | Purple | `#7B1FA2` |
| No, not, stop, pain | Red | `#C62828` |
| Social words, yes, quick phrases | Pink | `#AD1457` |

Text contrast is at least 4.5:1, and borders and icons at least 3:1. **[Source 7]**

### 4.4 Symbols and text

- One clear idea per symbol. Word **below** the picture, always the same side. **[Proposal]**
- Offer three modes: picture and word, picture only, word only. **[Proposal; Source 2 suggests considering all three for adults]**
- The user's own photo can replace any symbol. **[Decided: changing symbols]**
- People, clothes, food and places should look familiar in Jordan. An Arabic symbol project found that dress and gender mattered to therapists. **[Source 10]**
- Use a clear Arabic font, at least 16 sp on squares, with no cut-off letters. Never shrink text to fit: allow two lines. **[Proposal]**
- Add diacritics only where a word could be misread. **[Proposal]**

### 4.5 Sound and feedback

- Tapping a word speaks it at once and adds it to the sentence bar. **[Video, Therapist]**
- A new tap stops the current sound and speaks the new word. Never queue up ten words. **[Proposal]**
- **انطق** speaks the whole sentence, and can be pressed again and again. The sentence stays until the user clears it. **[Therapist, Proposal]**
- The pressed square shows a thick outline while it speaks, for people who cannot hear it. **[Proposal]**
- An adult can turn off speak-on-tap, for users who prefer to finish the sentence first. **[Proposal]**

### 4.6 Editing

- The adult lock is a simple gate (hold 3 seconds, then a PIN if one is set). A forgotten PIN must never block the board. **[Proposal]**
- An adult can change a word's text, picture, voice and position, or add and hide words. **[Decided: full customization]**
- **Hide** is the main action. **Delete** needs confirmation and has an undo. Built-in words can only be hidden. **[Proposal]**
- Hiding a word leaves an empty space. It does not pull other words into the gap. **[Proposal]**
- Hiding "لا", "خلص", "بوجعني" or "حمّام" shows a warning that explains why they matter. **[Proposal]**
- Save every change immediately. **[Proposal]**

### 4.7 Tips for adults

Short, in the adult area only, never over the board. **[Video, Proposal, Ask therapist]**

1. قول الكلمة، اضغطها، وبعدين اعملها.
2. استنّى شوي قبل ما تساعد.
3. رُد على كل رسالة، حتى لو الجواب لا.
4. لا تجبره يعيد أو يضغط.
5. لا تمسك إيده وتختار عنه.

### 4.8 Pain: show where

- "بوجعني" speaks at once, like any word, **then** opens a simple body picture, front and back. **[Therapist]**
- Tapping a body part speaks a full phrase that a Jordanian speaker has checked, because the verb changes: "راسي بوجعني", but "إيدي بتوجعني". **[Proposal]**
- Start with: راسي، عيني، ذاني، سني، حلقي، صدري، بطني، ظهري، إيدي، رجلي. Then "شوي" or "كثير". **[Proposal, Ask therapist]**
- Include a way to say pain in a private area, in plain and respectful words. **[Proposal, Ask therapist]**
- Closing the picture keeps "بوجعني" in the sentence. It never says what might be wrong or suggests a treatment. **[Proposal]**

### 4.9 Quick phrases

- Full phrases that speak with one tap, without building a sentence. TD Snap does the same with its QuickFires. **[Therapist, Source 18]**
- First set: أعطيني وقت، ما فهمت، عيدها لو سمحت، مش هيك قصدي، بدي دواي، بدي أرتاح، احكي مع أهلي. **[Therapist for the themes; our wording, Ask therapist]**
- The user or an adult can add their own phrases and photos.

### 4.10 Setup by the specialist

The right setup depends on the user more than on anything else, so a specialist can shape the board for each person, including how many folders it has. **[Voice notes, Decided: full customization]** The list and the timing below are ours. **[Proposal, Ask therapist]**

| What | Choices | Starts as | When |
|---|---|---|---|
| Profiles | A separate board for each user. Copy one as a starting point. | One profile | Sprint |
| Folders | Any number: add, rename, reorder, hide, choose the picture. Delete only your own. | The pages in 5.1 | Sprint |
| Words | Add, edit, hide or move, on the main board and in folders | The 24 words in 5.1 | Sprint |
| Which squares open a folder | Any word, linked to any folder | آكل، أشرب، بوجعني | Sprint |
| Board size | 2, 4, 6, 12, 16 or 24 words (4.2) | 24 | Sprint |
| After choosing a word | Stay in the folder, or return to the main board | Stay | Sprint |
| Speaking | Every tap, or only on انطق. Volume and speed. | Every tap | Sprint |
| Touch | Speak on touch, after a hold, or on release. Ignore double taps. | On touch | Sprint |
| Look | Picture and word, picture only, word only. Border or full colour. | Both, border | Sprint |
| Word steps | Save sets of visible words, such as "الأسبوع الأول", and add more over time without moving any | All visible | Later |
| Starting boards | Beginner, full board, adult phrases | Full board | Later |
| Other shapes, more than 24 words, tablet layouts, sharing a board with a family | | | Later |

**Rules that keep customization safe**

- **It works well with no setup at all.** Every option has a sensible start, so nobody must configure anything before speaking.
- Options sit behind the adult lock, in one short list with plain Arabic names.
- **Moving a word is always deliberate.** Turn on "move", move it, confirm. Never move words by an accidental drag.
- Before a big change, such as board size, save the old board and offer **رجّع اللوحة السابقة**.
- No setting can remove انطق, make a square smaller than 48 dp, or silence the app without a visible sign.
- **"Show all" for the adult:** hidden words can be shown for a moment, for modelling, then hidden again.

---

## 5. Words and speech

### 5.1 First core board (draft)

**What it is based on.** The feedback asked for a core board approved by ASHA. **We found none**, and in a later voice note the speaker did not name one. The dictation there is unclear. ASHA's page on communication aids links to boards made by others, and says that listing them does not imply endorsement. **[Source 19]** So never write "ASHA-approved". We use:

- **ASHA and National Joint Committee guidance** for how the app behaves: the right to refuse and give opinions, no entry requirements, and no choosing for the user. **[Source 1, 6, 20]**
- **The Universal Core** as the reference word list. It has 36 words, chosen by a University of North Carolina centre from existing core lists, AAC devices and word frequency. Its licence (CC BY 4.0) allows commercial use with credit. **[Source 21]**
- **Jordanian speech and the feedback** for everything an English list misses.

No study we found shows that one board is best for everyone. One review warns that core lists can leave out many words young children use early. **[Source 22]** That supports keeping everyday words such as آكل and أشرب, which the Universal Core does not have. In a study of 16 mothers talking to young children, "eat" and "drink" were both on the list of 267 frequent words. **[Source 23]**

This exact layout has **not** been reviewed or tested. **[Proposal, Ask therapist]** Read each row right to left.

| 4 (left) | 3 | 2 | 1 (right) |
| --- | --- | --- | --- |
| شو | هاد | إنت | أنا |
| وين | أروح | بحب | بدي |
| كمان | ألعب | أشرب 📁 | آكل 📁 |
| تعال | افتح | شوف | أعمل |
| آه | حمّام | استنى | ساعدني |
| بوجعني 📁 | خلص | ما | لا |

📁 = speaks first, then opens a page.

**How it compares with the Universal Core**

| | Words |
|---|---|
| In both | أنا، إنت، هاد، شو، وين، بدي، بحب، أروح، أعمل، شوف، افتح، ساعدني، كمان، ما، خلص |
| Added for daily life | آكل، أشرب، ألعب، تعال، استنى، حمّام، لا، آه، بوجعني |
| In the Universal Core, but in our folders | here (هون), who, when, why, good, put |
| In the Universal Core, not in Sawti yet | different, same, all, some, can, turn, in, on, up, he, she, and a few others |

**Starting words for the smaller boards [Proposal, Ask therapist]**

Only a starting point. The specialist can change every square. Read each row right to left, with rows separated by /.

| Size | Words |
|---|---|
| 2 | بدي، كمان |
| 4 | بدي، أروح / ساعدني، كمان |
| 6 | أنا، إنت / بدي، أروح / ساعدني، كمان |
| 12 | أنا، إنت، كمان / بدي، أروح، ساعدني / آكل، أشرب، حمّام / لا، خلص، بوجعني |
| 16 | أنا، إنت، هاد، شو / بدي، بحب، أروح، وين / آكل، أشرب، ساعدني، كمان / لا، حمّام، خلص، بوجعني |

Sizes 2, 4 and 6 also have the row of urgent words: لا، حمّام، خلص، بوجعني. Words that do not fit are in the folders, so nothing is lost.

**What changed from version 0.4**

- **آكل and أشرب are back** on the main board. **[Voice notes]**
- **مش and هون are off** the main board. **[Voice notes]** The earlier written comments had asked for them, and the Universal Core has "here" and "not". "ما" still covers "not" before a verb. We kept هون in places and مش in describing words. **[Proposal]**
- Folders now include verbs, food and drinks. **[Voice notes]**

**First words in each page [Proposal, Ask therapist]**

| Page | Words |
|---|---|
| Food (from آكل) | خبز، رز، جاج، بيض، جبنة، شوربة، تفاح، موز، شوكولاتة |
| Drinks (from أشرب) | مي، حليب، عصير، شاي |
| Verbs | أعطيني، آخذ، أحط، أقعد، أنام، أحكي، أسمع، أقرا، ألبس، أغسل |
| Feelings and describing | مبسوط، زعلان، خايف، تعبان، معصّب، ممل، حلو، مش، مش عاجبني، بردان، مشوّب، كبير، صغير |
| People | ماما، بابا، أخوي، أختي، تيتا، سيدو، صاحبي، المعلمة |
| Places | هون، هناك، البيت، المدرسة، الدكان، الحديقة، المستشفى |
| Questions and quick phrases | مين، متى، ليش، كيف, then the phrases in 4.9 |

**Do not freeze this yet. [Therapist]**

1. Treat positions as a draft, and tell testers so.
2. Try the board with a few real users, with a therapist or parent present. Note words they looked for and could not find, and taps on the wrong square.
3. Change positions **once**, then freeze them.
4. After that, a new version never moves words for someone already using the app.

### 5.2 Wording rules

- Write what people in Jordan **say**: "بدي مي", not "أريد ماء". A Jordanian speaker checks every word. **[Decided: accuracy]**
- One meaning, many wordings. "Water" is one symbol: مي in Jordan, موية in Saudi Arabia, مية in Egypt. **[Decided: dialects]**
- **Two people affect the wording: the speaker and the listener.** **[Therapist]**
  - Speaker: تعبان / تعبانة. The user chooses this once in settings.
  - Listener: إنت / إنتِ, ساعدني / ساعديني, شوف / شوفي, افتح / افتحي, تعال / تعالي, استنى / استني. For a group: ساعدوني.
  - A small switch beside the sentence bar sets who the user is talking to: a man, a woman or a group. It keeps the last choice. The word and voice change, but the picture and position do not. **[Proposal, Ask therapist]**
  - Never guess either one from a name, photo or voice.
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

**We may not say:** "علاج", "يعالج التوحد", "معتمد طبيًا", or that Sawti suits everyone who cannot speak.

**Never write "ASHA-approved", "معتمد من ASHA", "approved by therapists", "معتمد من أخصائيين" or a therapist's name** in the app, pitch, store page or demo without written agreement. Comments on a draft are not agreement.

### Symbol licences

| Set | What we found | Use it? |
|---|---|---|
| Mulberry | CC BY-SA 4.0: commercial use allowed, with credit and share-alike **[Source 13]** | **Yes, start here.** No Arabic labels listed, so we write our own. |
| Tawasol | Its page says CC BY-SA 4.0 in one place and non-commercial in another **[Source 14]** | Only after Mada confirms in writing |
| ARASAAC | Listed as non-commercial **[Source 14]** | Not if we plan to charge |
| PCS (used in TD Snap and in at least one of the example boards we were sent) | A trademark of Tobii Dynavox, all rights reserved | **No.** Learn from the layouts, never copy the pictures. |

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
  components/  SymbolTile, SentenceBar, FolderRow, ListenerSwitch
  screens/     Board, Topic, Phrases, BodyMap, Typing, Edit, Settings
  theme/       colours, sizes, fonts
assets/        symbols, audio, fonts
```

### 7.3 Data shape

```ts
type Dialect = 'jo' | 'sa' | 'eg';
type WordType =
  | 'person' | 'verb' | 'describe' | 'thing'
  | 'question' | 'refuse' | 'social';

type Form = {
  text: string;            // shown on the square: "ساعدني"
  spoken?: string;         // only when the voice needs other spelling
  audio?: string;          // built-in recording
};

type Wording = {
  agreesWith: 'none' | 'speaker' | 'listener';
  base: Form;              // "ساعدني", "تعبان"
  feminine?: Form;         // "ساعديني", "تعبانة"
  plural?: Form;           // "ساعدوني"
};

type SymbolItem = {
  id: string;              // stable, never reused: "water"
  type: WordType;
  image: string;
  wording: Partial<Record<Dialect, Wording>>;
  builtIn: boolean;
  opensPage?: string;      // آكل opens "food", بوجعني opens "body"
  protected?: boolean;     // لا، خلص، بوجعني، حمّام: warn
};

type Page = {              // main board, or a folder the specialist can add
  id: string;
  profileId: string;
  title: string;
  image?: string;
  order: number;           // place in the folder row
  hidden: boolean;
  builtIn: boolean;        // built-in pages can be hidden, not deleted
};

type GridSize = 2 | 4 | 6 | 12 | 16 | 24;

type ProfileSettings = {
  profileId: string;
  gridSize: GridSize;
  orientation: 'upright' | 'sideways';
  urgentRow: boolean;      // used at sizes 2, 4 and 6
  afterWord: 'stay' | 'return';
  speakOn: 'everyTap' | 'speakButton';
  touch: 'press' | 'hold' | 'release';
  labels: 'both' | 'picture' | 'word';
  fullColour: boolean;
};

type Placement = {         // position is data, never list order
  pageId: string;
  gridSize: GridSize;      // each size and orientation
  orientation: 'upright' | 'sideways'; // keeps its own layout
  symbolId: string;
  row: number;
  column: number;          // 0 = right-most
  opensPage?: string | null; // specialist's choice; null = opens nothing
  hidden: boolean;
};

type Phrase = {            // quick phrases and body-part phrases
  id: string;
  group: 'quick' | 'pain';
  image?: string;
  wording: Partial<Record<Dialect, Wording>>;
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

**Wording and layout [Proposal]**

26. Choose the wording in one function in `domain/`, from dialect, speaker and listener. If a form is missing, use `base`. Test every listener word in all three forms.
27. Changing the listener affects the next words. It never rewrites words already in the sentence.
28. A word with `opensPage` always speaks and joins the sentence **before** the page opens. Opening must never cut the sound off.
29. Pages, links and settings are data, stored per profile. No screen may assume a fixed number of folders or a fixed grid.
30. Board sizes live in one table: words, columns and rows. Adding a size means adding a row there and a starting layout, not a new screen.
31. Changing the size only changes which saved layout is shown. It never deletes or rewrites another layout.
32. Every setting has a default in one file. A missing or broken setting falls back to it, and the board still opens.
33. Store a `layoutVersion` with each profile. A new layout applies to new profiles only, unless the user or adult accepts it.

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
- [ ] "لا", "خلص", "بوجعني" and "حمّام" are on the main board.
- [ ] Switching the listener changes "ساعدني" to "ساعديني", in text and voice, and nothing moves.
- [ ] "بوجعني" speaks first, then opens the body picture, and "إيدي بتوجعني" is said correctly.
- [ ] "آكل" speaks in full, then opens food, and "أشرب" opens drinks.
- [ ] Add two folders, rename one, hide one and reopen the app: the board is right, and other profiles did not change.
- [ ] With 8 folders, المزيد appears, and every button is still at least 48 dp.
- [ ] All six board sizes open on a 360 dp phone without scrolling, with "لا", "خلص", "بوجعني" and "حمّام" on screen.
- [ ] Go from 24 to 4 and back to 24: every word is back in its place.
- [ ] Turn the phone: the board does not rearrange.
- [ ] A quick phrase speaks with one tap from its page.
- [ ] Every built-in word is within 2 taps, and no square is under 48 dp.
- [ ] Add, edit and hide a word, then close and reopen: changes are saved and no other word moved.
- [ ] Tapping quickly 20 times does not crash, freeze or build a queue of sounds.
- [ ] The adult lock stops editing but never stops speaking.
- [ ] It works on a small phone (360 dp wide) with the largest text setting, with all 24 squares visible without scrolling.
- [ ] TalkBack reads every button in Arabic.
- [ ] A person can use it with the sound off, and with the screen in greyscale.
- [ ] No key, name, photo or message appears in the code or logs.
- [ ] Every picture, font and recording is in `CREDITS.md`.

### Questions still open for the speech therapist

The first nine questions were answered in the comments on version 0.3. These are new. Ready to send, with the table in 5.1:

> مرحبا، شكرًا على الملاحظات، عدّلنا المسودة بناءً عليها. ضايل كم سؤال:
>
> 1. هاي اللوحة الجديدة، 24 كلمة. ترتيبها منطقي؟
> 2. "آكل" بتنطق وبعدين بتفتح الأكل، و"أشرب" بتفتح المشروبات. في كلمات ثانية لازم تفتح مجلد، مثل "أروح" للأماكن و"ألعب" للألعاب؟
> 3. شلنا "مش" و"هون" عن اللوحة، وتركنا "ما" عشان "ما بدي" و"ما بحب". هيك منيح، ولا الأحسن مربع جاهز "ما بدي"؟
> 4. في زر يحدد مع مين المستخدم بحكي: رجل أو امرأة أو مجموعة. مناسب، ولا معقّد؟
> 5. شو أجزاء الجسم اللازمة لصورة الوجع؟ وكيف نضيف المناطق الخاصة بطريقة محترمة؟
> 6. شو أهم الجمل الجاهزة للكبار بعد الجلطة؟
> 7. كم شخص لازم يجرب اللوحة، وقديش مدة، قبل ما نثبّت الأماكن؟
> 8. شو أهم 3 أشياء لازم الأخصائي يقدر يخصصها من أول نسخة؟
> 9. اللوحات الصغيرة (2 و4 و6): الكلمات مناسبة؟ ومنيح يضل تحتها سطر ثابت فيه "لا" و"حمّام" و"خلص" و"بوجعني"؟

---

## 9. The best of Proloquo2Go and TD Snap

The voice notes asked for a mix of the best parts of these two apps, plus customization. **[Voice notes]** We read their official pages and store listings on 26 December 2026. **We have not tried either app.** **[Source 18, 24]**

**Mix ideas, never copy.** Their symbols, vocabulary files and exact layouts belong to their makers. We draw our own board, write our own words and use Mulberry symbols.

| Idea | From | In Sawti |
|---|---|---|
| Core words stay in the same position | Proloquo2Go | Fixed positions (section 2) |
| Hide words in steps, without changing the grid or moving learned words | Both | Hide in place now, word steps later (4.10) |
| Show hidden words for a moment | Proloquo2Go | "Show all" for the adult (4.10) |
| Folders by topic and by type, such as actions and describing words | Proloquo2Go | Folders in 5.1, any number (4.10) |
| Fewer, bigger squares or more, smaller ones, depending on the person | Both | Six sizes, from 2 to 24 words (4.2) |
| Each size remembers its own layout | TD Snap | 7.3 |
| Copy an existing user as a start | Proloquo2Go | Profiles (4.10) |
| Phrases that speak at once and stay out of the sentence | TD Snap | Quick phrases (4.9) |
| Select on touch, after a hold, or on release | TD Snap | Touch options (4.10) |
| Backup voice without internet | TD Snap | Voice order (5.3) |
| Photo album, scripts and topics for aphasia | TD Snap | Later version |

**What we do differently [Proposal]**

- Proloquo2Go has 23 grid sizes and TD Snap's core board has 12. We offer six, and keep the same map in each, because every size is another layout to learn and test.
- TD Snap's Motor Plan set returns home after each word. We stay in the folder, with a setting to return.
- Both have years of features. We ship few options that work well, and add more when therapists ask.

**How they compare**

| Topic | Proloquo2Go | TD Snap | Sawti |
|---|---|---|---|
| Devices | iPhone, iPad, Apple Watch | iPad and Windows | Android first |
| Price | $249.99 up front | Free download. **Speech needs $9.99 a month after a one-month trial.** | Proposal: never charge for basic speech |
| Arabic | Not listed | Core board and themed phrases. Aphasia, scanning and Motor Plan sets do not list Arabic. | Jordanian wording and voice first |

**TD Snap already supports Arabic, so never claim that Sawti is the first or only Arabic option.** It has had an Arabic board since 2021 and Arabic themed phrase pages since 2024. We found no mention of which Arabic it uses, or of Jordanian.

**Before the demo:** try TD Snap's Arabic board on an iPad during the free month. Check whether it says "بدي" or "أريد", and how its voice sounds. That is the fairest way to show what Sawti adds.

---

## 10. Sources

Checked 25 and 26 December 2026. Some were read as summaries or stored copies, as noted.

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
16. PrAACtical AAC, [colour systems for communication boards](https://praacticalaac.org/strategy/communication-boards-colorful-considerations/). A specialist blog, not a study. Its version uses pink for prepositions and brown for adverbs, which we merged into other groups.
17. AbleNet, [modelling compared with prompting](https://support.ablenetinc.com/aac-education-and-resources/ableteams/modeling-vs-prompting/). A company guide.
18. TD Snap: [product page](https://us.tobiidynavox.com/products/td-snap), [Jordan App Store listing](https://apps.apple.com/jo/app/td-snap/id1072799231), [manual](https://download.mytobiidynavox.com/Snap/documents/TD_Snap_UsersManual_en-US.pdf), [release notes](https://download.mytobiidynavox.com/Snap/documents/ReleaseNotes/TD_Snap_Release_Notes.pdf), [aphasia set](https://us.tobiidynavox.com/pages/td-snap-aphasia), [touch options](https://www.tobiidynavox.com/blogs/support-articles/how-do-i-change-access-methods-in-td-snap) and [Vocabulary Filter guide](https://support.ablenetinc.com/guides/td-snap/using-the-vocabulary-filter-in-td-snap-motor-plan/). The manual and release notes were read in part.

19. ASHA, [communication aids](https://www.asha.org/practice/communication-access/communication-aids/). Other ASHA pages could not be opened, so ask a therapist to point us to a board if they know of one.
20. National Joint Committee, [AAC page](https://www.asha.org/njc/aac/). It says there are no specific prerequisites for starting AAC.
21. University of North Carolina, [Universal Core vocabulary](https://www.med.unc.edu/ahs/clds/universal-core-vocabulary/). It was made for students with significant disabilities learning in English.
22. [Review of core word lists for young children, 2020](https://pubmed.ncbi.nlm.nih.gov/32172598/). Abstract only.
23. [Study of the words mothers use most with young children](https://core.ac.uk/download/211231704.pdf). In English, with children who were developing typically.

24. Proloquo2Go: [vocabulary](https://www.assistiveware.com/product/proloquo2go/crescendo), [grid sizes](https://www.assistiveware.com/blog/adjustable-grids), [showing words in steps](https://www.assistiveware.com/support/proloquo2go/vocabulary-grammar/introduce-core-words), [users](https://www.assistiveware.com/support/proloquo2go/basics/users) and [App Store listing](https://apps.apple.com/us/app/-/id308368164). TD Snap: [pages and grids](https://ca.tobiidynavox.com/blogs/support-articles/understanding-pages-and-button-grids-in-td-snap).

**Worth getting:** a 2025 study, [Development of an Arabic core vocabulary list for children using AAC](https://pubmed.ncbi.nlm.nih.gov/40576336/). It is the closest research to Sawti that we found, but we could only see its title. A therapist or university library may have the full paper. Compare our board with its list before freezing positions.

**Videos from the speech therapist** (watched through frames and automatic captions, without audio):
[modelling the word "go"](https://www.youtube.com/shorts/_WWlnyQbC0k) and
["This is boring"](https://www.youtube.com/shorts/xLD_YZNGwdo).
