# Dax AI V12

V12 account-free, offline-first update based on the supplied Dax AI V12 project.

## V12 changes
- Removed duplicate encyclopedia titles across all loaded packs.
- Removed duplicate feature catalogue names and dictionary headwords.
- Added 100 independent local utilities in the V12 Standalone Tools panel. These are actual browser-side tools, not AI prompt workflows.
- Preserved existing Gemini integration and existing app modules.


## V12 update
- Added a searchable V12 Feature Center containing the 100 requested new feature entries, without repeating overlapping names.
- Added a Mobile Assistant panel with browser-supported speech input/output and a handoff to the existing Dax chat.
- Added an AI Video Studio that renders simple text-scene slideshow videos locally and exports WebM where MediaRecorder is supported.
- Added a basic 3D Model Creator for primitive models with OBJ export.
- Added browser-side utilities for JSON formatting/validation, regex testing, code comparison, API requests/responses, Git log visualisation, current-page inspection, accessibility checks, performance timing and selected-file checks.
- Kept the Gemini integration and existing offline tools. New local notes and presets are stored on the device unless separately exported.
- The interface is responsive for Android and PC browsers. PS4/PS5 support is best-effort through their available web browser; this is not a native PlayStation app and browser/API restrictions may limit features.
- Some advanced catalogue entries are guided workflows or integration placeholders, not fully implemented autonomous services. Database access requires a configured server adapter; privileged device, console, background and cross-origin operations remain subject to platform permissions.



## V12 changes
- Removed the login/sign-up screen and account-based entry flow. Dax opens directly.
- Uses a random browser-device ID for optional server-side isolation; no email or password is required.
- Preserved existing V12/V12 chat tools, private/temporary chat, Personal Tutor, Gemini chat and Gemini image creation/download.
- Kept all 51,561 existing encyclopedia entries across A–Z. All 26 letter packs plus general/extra packs remain in the project; no topic titles were removed.
- Added offline encyclopedia lookup for definitions and available article details, including longer text, detailed text, history, characteristics and examples.
- The service worker pre-caches the A–Z packs during installation so the offline knowledge library is available after installation. This is about 33 MB of uncompressed encyclopedia JSON and may take time/storage during the first install.
- Added HTTP compression for text and JSON responses to reduce transfer size without deleting knowledge.
- Offline answers avoid inventing facts when a matching entry is unavailable. Chat history and saved facts remain in browser storage on that device; export a backup before clearing browser data.

## Run
Requires Node.js 20+. Run `npm install`, configure `GEMINI_API_KEY` using `.env.example`, then run `npm start`. No login or sign-up setup is required.

# Dax AI V11 — AI Studio and Image Creator

A mobile-friendly, installable AI chat app with device-local saved chats, offline tools and a local device clock.


## V11.7 — 250-feature roadmap expansion

- Added all 250 ideas from the V11.7 roadmap to `V11.7-FEATURE-ROADMAP.json`.
- Added missing workflows to the searchable Feature Studio; existing/overlapping capabilities are reused rather than duplicated.
- The Feature Studio now contains 404 searchable entries.
- The new workflows prepare guided requests in the existing Gemini chat. They are not all separate native modules.
- Device monitoring, background processing, file operations, encryption, security scanning, automatic updates, microphone/screen access and other privileged actions work only where the browser, device and backend explicitly support them.
- Offline features use bundled or locally saved data. Gemini reasoning and website reading still require internet.
- Updated the service-worker cache key to make installed clients fetch the V11.7 catalogue.

## Requirements

- Node.js 20 or newer
- A Gemini API key from https://aistudio.google.com/ (needed for online chat and image generation)

## Run locally

1. Unzip the project.
2. Copy `.env.example` to `.env` and add your `GEMINI_API_KEY`.
3. Run `npm install`, then `npm start`.
4. Open `http://localhost:3000`.

## V10 expanded knowledge and tools update

- The offline Dictionary contains **1,301 unique words**, including 25 additional entries.
- The offline Encyclopedia contains **19,402 unique topics**, including 25 new topics for each letter A–Z (650 additions).
- Dictionary and Encyclopedia each have one canonical full-list browser. Older shortcuts route to the same browser instead of creating duplicate lists.
- Duplicate topic titles and dictionary words are removed using normalized title/word matching.
- Appearance now includes **26 themes**, 15 preset accent colours, and a custom colour picker.
- Ten new Gemini-powered prompt tools are included: Flashcard Deck Builder, Lesson Plan Designer, Travel Itinerary Planner, Recipe & Meal Planner, Household Chore Organizer, Career Exploration Guide, Resume Builder, Book Discussion Guide, Personal Budget Planner, and Event Planner.
- The service-worker cache name is updated so installed browsers can fetch the new app files. Encyclopedia and dictionary data are cached as they are opened online, making them available for later offline use on that device.


## Earlier feature update
## Additional V7 offline tools

- Advanced scientific calculator with expression support (brackets, powers, square roots, trigonometry in degrees, logarithms, constants) and saved calculation history.
- Unit converter for length, mass, temperature, volume and time.
- Offline school planner with dated events.
- Countdown timer and stopwatch. Timers require the app page to remain open; browser/OS background limits may delay alerts.
- Clipboard history for copied text while the app is open, subject to browser clipboard permissions.
- Favourite answers saved locally (paste an answer into the save box).
- Text-to-notes organiser and local note saving.
- Offline flashcard creation and review.

These tools store their data in the browser's local storage on that device. They do not automatically sync to another device or account.


## V11 update

- Updated project/package branding to V11.
- Added a searchable V11 Feature Studio with 110 prompt-driven workflows, including the 100-feature roadmap and five advanced ideas supplied for V11, plus project-memory controls, interactive calculator/chart planning, research-to-report planning, and code-test planning.
- The Feature Studio prepares a prompt in the existing chat. It does not create a separate implementation of every listed tool.
- Added planning workflows for real-time voice/vision, long-term project memory, interactive UI output, permission-based agent workflows, and code/math verification. Actual live camera/video, autonomous external actions, and sandboxed code execution still require dedicated supported backend/client implementations and are not claimed as working features.
- Preserved the V10 encyclopedia data. It contains 19,378 topic records across A–Z, with 734–780 records per letter, already exceeding the requested 250-topic-per-letter minimum. No duplicate filler topics were added.
- Existing encyclopedia entries remain available offline according to the app's existing caching/storage behaviour. Gemini-powered responses still require internet and API quota.

## Features

- **Accounts and guests:** Log in, Sign up, or Continue as guest. Dax AI does not impose daily message limits. Google AI services may still apply their own quotas, rate limits, or billing requirements. Passwords are hashed.
- **Saved chats:** accounts save chats on the server (they follow you across devices); guests save them in that browser.
- **Installable:** works as an app on phones and computers (see below).
- **Modes:** All-around (everyday answers, depth matched to the question) and Research (thorough, organized, separates what is established from what is uncertain, and suggests sources to check), Fast (short, straight-to-the-point answers) and Simple (plain words, short, easy to follow).
- **Google Search grounding** for current facts (turn off with `GEMINI_GROUNDING=false` if your model doesn't support it).

## Install it as an app (PWA)

Browsers only allow installing from **HTTPS** (or `localhost`), so deploy it first.

- **Android / Chrome / Edge / desktop:** open the site, then tap **Install app** in the sidebar (or the browser's install icon).
- **iPhone / iPad:** open the site in Safari, tap Share, then **Add to Home Screen**.
- **APK for Android:** once the site is live on HTTPS, paste its link into https://www.pwabuilder.com/ and download the Android package.

## Free tier notes

- Google's free tier has its own daily and per-minute caps, and they can change. When they're hit, the app shows a friendly "try again in a few minutes" message. Keep the daily limits in `.env` modest.
- On the free tier, Google may use your prompts to improve its products, so don't put anything private into the app.

## Deploy

Deploy to a Node.js host that supports environment variables (Render, Railway, Fly.io). Set `GEMINI_API_KEY` and `SESSION_SECRET` in the host's dashboard.

### Response actions

Every completed answer has a compact action bar underneath it:

- **Copy** copies the whole answer. **Regenerate** writes another answer to the same prompt and replaces that answer (if it fails or you press Stop, the old answer stays).
- **Read aloud** speaks the answer with your device's text-to-speech; press it again to stop. It is hidden on browsers that don't support speech.
- **Like / Dislike** mark the answer. The mark is saved with the chat on your device and included in Save all my data. Press it again to remove it.
- **Share** opens your device's share sheet, or copies the answer if sharing isn't available.
- Your own messages have an **Edit** (pencil) button. Edit, then **Send** to resend it; Dax answers again and any messages after it are removed (you are asked first). If the resend fails, your original messages are kept.
- While Dax is working, **Send** turns into a red **Stop** button. Stopping cancels the request and puts your message back in the box.

Photos and files are kept in memory only for the current page, so after you reload, Regenerate and Edit resend just the text.

### The + menu

The **+** button at the bottom-left of the message box opens a menu:

- **Scan a photo** (gallery) and **Take a photo** (camera): Dax describes the photo and reads any text in it.
- **Attach a file**: a PDF (up to about 2.8 MB) or a plain text file (txt, md, csv, json, code; up to about 400 KB). Dax reads it and answers about it. With no message it summarizes the file.
- **Research mode**: switches the Mode to Research.
- **Quick actions**: Summarize, Explain simply, Translate and Improve my writing put a starter into the message box for you to finish.

Later messages remember Dax's earlier answer about a photo or file, but not the photo or file itself. Photos and files need the internet.

### Scan a photo

The 📷 button next to the microphone scans a photo: it attaches a photo (from your gallery or camera). The photo is shrunk on your device, sent to Gemini together with your message, and Dax describes or answers questions about it. If you send a photo with no text, Dax describes it and reads out any text it can see.

- The chat keeps only a small thumbnail, not the full photo, so saved chats stay small. Dax sees the photo for that one message; for follow-up questions it remembers its own earlier description.
- A photo counts as one message. Photos need an internet connection.

### Offline mode

Once you've opened the app online once, it can open with no internet (it's an installable PWA). While offline:

- A yellow bar says you're offline.
- Dax answers a few basics on its own: greetings, the time and date, and simple maths like `12 * 7`. Anything else gets a short "ask me again when you're back online".
- Chats you already opened can still be read. New offline messages are saved on your device and sent to your account automatically when the internet returns.
- Gemini answers and voice chat need the internet.

### Voice chat (Talk button)

The 🎙 button next to Send opens a live voice conversation with Gemini (`gemini-3.8-live` by default). Allow microphone access when asked, and use headphones for the best result. When you press End, the spoken conversation is saved into the chat as text.

- Your API key stays on the server; the browser talks to `/api/live`, which relays to Google.
- Voice sessions are not counted against a Dax daily message allowance. The AI provider and network may still end or limit a session.
- Optional settings in `.env`: `GEMINI_LIVE_MODEL`, `GEMINI_LIVE_VOICE`, `GEMINI_LIVE_SEARCH`.
- Needs HTTPS (or localhost) for the microphone, and a host that supports WebSockets (Render, Railway, Fly, etc.).

### Where your chats are saved

Chats are saved **on the device you use** (your browser's local storage), not on Render. Render only runs the AI connection, so a Render restart can't delete your chats.

- **💾 Save all my data** (sidebar, or in Settings) downloads your chats, photo thumbnails and a scrambled copy of your account as a `.json` file. **⬆ Load saved data** loads one back, merging with what's already there. The login page also has **Restore from a backup file**, for a new device or a wiped server. Keep the file private. Use these to move chats between your phone and computer, or to keep a copy.
- Chats are per device and per browser. They are lost if you clear the site's data in your browser, use a private window, or uninstall the app. Save a backup now and then.
- Installing the app to your home screen helps browsers keep the data.
- Chats are stored locally until browser/device storage is full; export backups regularly.

### Settings menu

The **⚙ Settings** button at the bottom of the sidebar opens a menu with your account, the Gemini connection status, Save/Load backup, Install app, the setup guide and Log out. Tap outside it or press Esc to close it.

### Accounts

Accounts (email + password) are stored on the server, so on Render's free plan they are wiped on restart. After you sign in, this device keeps a scrambled (hashed) copy of your account. If the server forgets it, logging in again with the same email and password restores the account automatically, and your chats (saved on this device) are all still there. This only works on a device you signed in on before; on a new device, sign up again and use Load backup. For solo use, the simplest setup is guest mode: set `ALLOW_SIGNUP=false` and keep `ALLOW_GUEST=true`. To keep accounts permanently, set up a free Postgres database and add its link as `DATABASE_URL` (Neon works). Tables are created automatically, and the startup log says `Storage: Postgres`. Daily limits are kept in memory and reset on restart.

AI output may be incorrect. Verify important facts and calculations.

## Earlier feature update
- Added local saved facts/memory that is included as context in future online chats on the same browser/device.
- Added offline calculator, basic explanations, study notes, common spelling suggestions, chat summaries, and saved-fact recall. These run in the browser without Render or Gemini.
- Added quick actions for study help, spelling, chat summaries, and saved memory. The same shortcuts use Gemini when online and local handling when offline.
- Added follow-up suggestion chips after completed answers.
- Strengthened Research mode instructions to verify claims when Google Search grounding is available and to say when verification is unavailable.
- Existing chat backup now includes local memory facts.

Note: local memory is device/browser-specific. It is not automatically synced between devices. Use Save All My Data / backup to export it. Offline explanations and spelling are intentionally limited; they do not replace online research or a full language checker.


## Earlier feature update
- Personality presets and adaptive/short/detailed answer length (stored in this browser; sent with online requests).
- Research mode uses Gemini Google Search grounding when `GEMINI_GROUNDING=true` (default) and displays returned grounded source URLs when provided by Gemini.
- Theme customization: Midnight, Dark, Purple and Light.
- Local task assistant: add, list, complete and delete tasks; task data stays in this browser and does not require the server.

## Earlier feature update

- Added **Coding mode** (+ menu and Mode list) with Write, Debug, Explain and Improve code shortcuts. Code in answers shows in code blocks with a Copy button. Needs internet.
- Added **chat search** (sidebar Chat History, or + menu → Search chats). Searches titles and message text.
- Added **pinned chats**. Pin from any chat row, filter pinned only, or open them from + menu → Pinned chats. Pins are included in backups.
- Settings → Appearance now has: theme (Midnight, Dark, Purple, Light), accent colour (6 presets + any custom colour), text size (Small, Medium, Large) and Reset appearance. Choices are saved on the device and included in backups.
- **Automatic offline mode:** Dax checks the connection by itself (wifi/data AND whether the Dax server can be reached) every few seconds and whenever you return to the app. A pill at the top right shows Online/Offline. If the server is asleep, restarting or down, or the wifi has no internet, Dax switches to offline mode on its own, and switches back when the connection returns. The app page is saved on the device, so it opens even when the server is off. Offline mode never needs the server: it handles maths, time/date, saved study topics, spelling checks, chat summaries and saved facts. Open the app online once first so it can save itself.
- **Offline mode switch** in the sidebar, right above Settings and Save Data. Turn it on to force offline mode: nothing is sent to the server and only the built-in offline tools answer. It stays on after closing the app until you turn it off. With it off, Dax keeps detecting the connection automatically.


## Earlier feature update

This build includes a local offline tools panel with a compact dictionary, local text-document storage/search (TXT/MD/CSV), basic study-note extraction, basic practice prompts, local chat search, common spelling corrections, a small educational fact collection, device text-to-speech, browser speech recognition where supported, and a basic code-structure scanner.

Important limitations: PDF/DOCX parsing, image understanding, advanced offline writing/code generation, and offline translation are not enabled because their parsers/models/language packs are not bundled. Voice recognition depends on browser/device support and may require connectivity. Offline memory and chat search use this browser's local storage and are not automatically synced across devices.


## Earlier feature update
- Answer modes: Quick, Detailed, Explain Like I'm 12, and Professional.
- Chat folders: assign chats to named folders and filter by the built-in folder names.
- Daily Knowledge: a rotating saved fact, available offline.
- Custom shortcuts: save reusable prompts in Settings.
- Export current chat as TXT or print/save as PDF.
- Existing online features retained: photo/camera maths questions, chat search, pinned chats, quick response actions, follow-up prompts, context from recent messages, and online/offline status.

Provider note: this project currently configures Gemini as its only online provider. A true multi-model switcher requires adding and configuring other provider integrations and API credentials; it is not enabled by this update.

## Additional V7 AI upgrades

- **Chat branching:** use the branch icon beneath an assistant answer to create a separate chat from that point. The original conversation remains unchanged.
- **Advanced Memory:** Settings → Advanced Memory lets you add, view, edit and delete individual saved facts or preferences. Memories are stored locally in this browser/device.
- **Smart Response Modes:** choose Fast Mode, Balanced Mode or Deep Thinking from the composer mode selector.
- **Chat Search & Folders:** search conversation titles and message text, filter by folder, and move chats into custom folders from the chat list.
- **Deep Research Mode:** select Deep Research in the composer mode selector or the + menu. It uses Gemini Google Search grounding when configured and available to compare sources and build a report.
- **Advanced Math Solver:** select Advanced Math Solver in the composer mode selector or + menu, then type the maths question directly into the message bar. Advanced AI solving requires an online Gemini connection; basic local calculations remain available offline.

## Additional integrated studios

This build includes four additional in-app studio cards:
- Quiz Generator: guides Gemini to quiz one question at a time, mark answers and keep a score in the conversation.
- Data Analysis Studio: accepts CSV and JSON as text attachments or pasted data, then asks Gemini to inspect, summarise and analyse the supplied data.
- Personal AI Planner: opens the existing on-device task manager; tasks remain stored locally in the browser on that device.
- Creative Studio: guides brainstorming and mind-map-style outlines in the normal Dax AI chat.

No Live Web Search feature was added. These studios use the existing Dax AI chat and task features.
## Earlier feature update

This update adds in-app studio cards for Answer Comparison, Step-by-Step Solver, Voice Typing, Presentation Maker, Flashcard Maker, Homework Scanner, PDF Chat, Diagram Maker, Code Playground, File Converter, Smart Notes, AI Summarizer, Goal Tracker, AI Tutor, Custom AI Personality, Knowledge Library and Prompt Builder. Existing app features are reused where available: browser speech synthesis for reading answers aloud, PDF/image attachment support, chat export, saved tasks, memory and personality settings, and local notes/documents.

The Code Playground runs pasted HTML/CSS/JavaScript in a sandboxed preview iframe with a restrictive content policy. Voice typing depends on browser speech-recognition support and microphone permission. AI-powered studios use the existing Gemini chat endpoint and therefore require internet and a configured Gemini key. Presentation Maker and File Converter currently return copyable structured content through chat; they do not generate native PowerPoint or Word files in this build.

## Offline priority upgrades

- Advanced calculator with local calculation history, unit converter, calendar/planner, alarm, countdown timer and stopwatch. Alarm and timer alerts require the app page to remain open and active.
- Clipboard history, favourite answers, text-to-notes, offline flashcards, saved TXT/MD/CSV documents and document-based practice quizzes.
- Offline dictionary, saved-notes search, study progress tracker, maths/science formula library, saved AI answers library and a basic offline homework helper.
- These tools store data in this browser on this device. They do not require Gemini, Render or Wi-Fi. Save answers and study materials before going offline. The offline homework helper is limited to basic arithmetic and its built-in topics; it is not a full AI model.


## Earlier feature update

- Storage Manager estimates localStorage usage for this browser/device; the figure is approximate and does not include all browser-managed storage.
- Chat Pinning was already present and remains available in chat history. Chat Rename is now available beside each saved conversation.
- Chat Themes now includes Ocean, Forest and Sunset palettes, alongside the existing themes and custom accent colours.
- Quick Actions were already present; Explain Simply is retained and an Answer Confidence Check prompt has been added. Confidence labels are generated by the AI and are not independently verified scores.
- Backup and Restore were already present; backup files now also include the offline timetable.
- Offline Timetable lets users add and remove weekly day/time/subject entries. Entries are stored locally and included in backups.

These additions use local browser storage and require no internet for the storage manager or timetable. Chat renaming, pinning, themes and quick-action prompts work within the existing app.


## Friendly offline chat
Dax now has built-in casual conversation replies for greetings, check-ins, thanks, goodbyes, and common small-talk messages. These replies run locally without Wi-Fi or the Gemini API. Offline small talk is rule-based rather than a full generative AI conversation.


## Online mode upgrades (December 2026)

The online Dax AI Studios now include guided workflows for web research and fact checking (using the server's existing Gemini Google Search grounding), multi-answer generation, conversation-context follow-ups, smart follow-up suggestions, website code generation, code debugging, YouTube transcript summarising, response-style selection, saved-memory access, translation, task-workflow planning, and instruction-based regeneration.

The voice assistant card opens the existing Gemini Live voice-chat feature. Conversation context uses recent chat history and the existing on-device memory feature. The new website builder produces code that can be copied into the existing Code Playground for a local preview.

Limitations: YouTube summaries require accessible transcript/captions or text pasted by the user; a link alone may not provide the video contents. Task automation creates plans and checklists; it does not perform external actions. Web research and fact checking depend on the server's configured Gemini API key and Google Search grounding.

## Earlier feature update
- Redesigned the Settings dialog with a responsive two-column dashboard on wider screens and stacked cards on phones. Existing setting controls and IDs are preserved.
- Redesigned the Live voice conversation screen with a session header, animated voice orb, transcript panel, microphone guidance and a clearer end-call control. Existing voice-chat element IDs and WebSocket behaviour are preserved.
- Refreshed the sign-in / sign-up page with a new welcome layout, improved mobile styling, clearer account copy and a show/hide password control. Existing login, signup, guest and backup-restore endpoints remain unchanged.
- Updated the service-worker cache name so browsers can fetch the refreshed interface assets.


## Earlier feature update
- AI Debate Mode, Assumption Detector, Knowledge Gap Detector and Smart Error Recovery prompt modes.
- Answer Personaliser and Custom Instructions saved locally on this device.
- AI Mind Map Maker, AI Diagram Explainer (attach an image), Interactive Coding Tutor, AI Spreadsheet Assistant and AI Report Generator.
- Temporary Chat skips saving messages to local chat history.
- Conversation Summary sends the current conversation to the AI for a summary.
- Message Reactions add Helpful / Unclear feedback controls alongside the existing feedback controls.
- Chat Lock uses WebAuthn platform authentication where the browser/device supports it.

AI-powered tools require internet access and the configured Gemini backend. Mind maps are returned as structured text, not a separately rendered interactive graphic. Chat Lock support depends on HTTPS, browser support and device authentication setup. Temporary chat is not saved to local chat history, but it is not a forensic privacy or server-side deletion feature; avoid entering sensitive information. 

## Offline tools menu (offline-hub.js)
Open the sidebar and tap "Offline tools". Every tool shows a "How to use" box, plus Copy result and Send to chat buttons.
Image tools, the phrasebook translator, a bigger dictionary (with your own words), fill-in-the-blank practice tests and on-device voice typing all run in the browser with no internet. The service worker caches offline-hub.js along with the other app files.

## Vocabulary, phrases, pronunciation, idioms and knowledge (offline-language.js)
Four study tools plus a Knowledge search tool sit in the Offline tools menu. Offline Dax answers "What is X?", "What does X mean?", "Define X" and "How do you pronounce X?" from the built-in entries first. Knowledge packs (JSON) can be imported in the Knowledge search tool. This is stored-entry search, not an AI language model.

## Encyclopedia (public/encyclopedia.json)
About 60 extra encyclopedia topics load with the app and are cached for offline use. To add more, edit encyclopedia.json and use the same {"topics":[{"title","text","keywords"}]} format.

## Full dictionary and general encyclopedia
public/dictionary.json holds about 200 common English words. public/encyclopedia-general.json holds general knowledge topics (landmarks, countries, animals, food, sport, inventions, festivals). Offline Dax answers meaning questions from the dictionary and general questions from the encyclopedia. The Full dictionary tool lists them.

## Earlier project update
Offline tools menu with instructions, encyclopedia, dictionary, language tools and offline chat answers.

## Offline study tools (offline-study.js)
Thesaurus (thesaurus.json), subject libraries (filtered from the encyclopedia), formula library (formulas.json), flashcards, quiz maker, revision notes, grammar checker. All work with no internet.

## Online intelligence tools (online-advanced.js)
Advanced reasoning, self-correction, answer confidence, assumption detector, debate mode, adaptive explanation, deep research, research report, fact verification, code generator, code debugger, spreadsheet assistant, workflow creator and data analyst. Each builds a clear prompt and sends it through the chat, so they need internet. The citation generator works offline.

## Projects and auto research (online-advanced.js)
Long-term projects save goals and notes on the device (localStorage key dax_projects_v1) and send them with your questions. Auto research sends one structured prompt that asks Dax to split a topic into sub-questions and write a report.

## Typing just a topic name
Offline Dax now treats a bare topic name, such as "tsunami", "gravity" or "break the ice", the same as "What is …?". Only exact matches count, so normal chat is unchanged.

## Everyday chat, jokes and riddles (offline-language.js)
Offline Dax answers greetings and small talk (Hi, How are you, What's up, I'm bored, Thank you, Bye). It also tells jokes (tell me a joke, knock knock, dad joke, science joke, school joke, riddle, funny fact). The Joke centre in Offline tools has joke types, More jokes, and riddle answers.

## Dax Mini Arcade (mini-arcade.js)
Six offline games: Guess the Number, Tic-Tac-Toe (Dax plays O), Rock Paper Scissors, Word Guess, Trivia Quiz and Memory Match. Type "I want to play a mini game" in the chat to open it, or find Mini Arcade in Offline tools. Type "I want to hear a joke" for a joke.

## v10 additions
- Online study modes (online-advanced.js): AI tutor, exam practice, essay assistant, multi-language helper. They send a prompt through the chat, so they need internet.
- Photo translator (online-advanced.js): attach a photo of text, choose a language, and the chat reads and translates it. Needs internet, because reading text from a photo uses the online AI.
- Language packs (offline-language.js, packs/): German phrases work offline. Import more packs as JSON.
- Offline conversation history: saved chats stay on the device and can be searched with the Chat search tool with no internet.

## Speaking in translators (offline-language.js, offline-hub.js)
Translation and Language packs can read words aloud in the target language (🔊 Hear) and listen for a spoken word (🎤 Speak a word, or Try saying it). These use the device's built-in voices, so they work offline when the voice is installed.
## Chess and Checkers (mini-arcade.js)
Play Dax offline in the Mini Arcade. Chess is simplified: no castling or en passant, and pawns promote to queens. Dax picks moves with a short look-ahead, so it is beatable but not a strong player.
## Dictionary
dictionary.json now holds 500 words (word, part of speech, meaning, example).

## Online message on entry
When the site or app opens, Dax checks the connection and says "You are online" (or offline / Offline mode is on) in the welcome message, or as a short pop-up if the welcome was already shown this session.

## No wifi or internet = Offline
The app says Offline when the device has no wifi/internet or the server cannot be reached. When Dax runs on this device or a home network (localhost, 192.168.x.x, .local), it also checks that the internet itself works.


## V9 dictionary, games and jokes update
- Expanded the full offline dictionary with additional student-friendly entries across A–Z.
- Added Hangman, Word Scramble, Math Sprint and Sequence Memory to the offline arcade.
- Expanded offline knock-knock, dad, science and school jokes, riddles and funny facts.
- The full dictionary and full encyclopedia remain available; mini versions remain removed.

## V9 online workspace tools
The V9 New features panel now opens dedicated online workspaces for Document Intelligence, Knowledge Graph, Multiple Expert Mode, Project Manager, and Mind Map Generator. Each workspace collects the relevant inputs and sends a structured request through the normal Dax chat/Gemini path. Document Intelligence accepts PDF or text attachments using the existing chat file pipeline; after choosing a file, the request is placed in the composer and the user presses Send. These tools require internet access and a valid Gemini configuration; they are not offline AI models.


## V9 encyclopedia expansion
- Added 150 additional searchable encyclopedia subtopics for each letter A–Z (3,900 additions).
- Offline encyclopedia results now support Short, Long, and Detailed explanation modes.
- The full dictionary and full encyclopedia remain available in Offline Tools.



## V9 encyclopedia expansion

- Added 500 additional searchable A–Z encyclopedia study entries for each letter (13,000 additional entries total).
- Each entry includes short, long, and detailed offline explanations.
- V9 had photo attachment for image understanding. V10 adds a dedicated image-generation workspace.

Dictionary update: 500 additional unique learner-friendly entries have been added to `public/dictionary.json`. The full dictionary now contains 1076 entries.


## Dax AI V10 additions

- **Custom AI Studio:** create, edit, switch, export and import multiple custom assistant profiles. Profiles are stored in the current browser/device. The active assistant's name, purpose and instructions are sent with online chat requests.
- **AI Image Creator:** a dedicated image-generation workspace with prompt, visual style and aspect-ratio controls, plus a download action. It calls the server-side `/api/images` endpoint; the API key is never sent to the browser.
- **No Dax-imposed daily usage caps:** guest and account chats are not blocked by a daily message counter, saved chats are not capped at 100, and voice sessions do not consume a daily message allowance. This does not remove Google/provider quotas, rate limits, model availability, network limits, or possible provider charges.
- Existing V9 document handling, coding workflows, Gemini Live voice, study tools, research mode, themes, chat folders/search and local memory controls are retained.

### Image Creator setup

Set `GEMINI_API_KEY` on the server and set `GEMINI_IMAGE_MODEL` to an image-generation-capable Gemini model available to that API key. The default is `gemini-3.1-flash-image`; change it if that model is unavailable to your API key or project. Image generation requires an internet connection and cannot run offline unless a separate local image model is installed.

### Plugin integrations

The existing V10 codebase retains the plugin-integration roadmap, but no third-party connectors are preconfigured. Real integrations need a chosen provider, OAuth/API credentials, permission scopes and server-side connector handlers; do not paste private API keys into browser-side settings.


## V10 encyclopedia and appearance additions
- Added a supplemental offline encyclopedia pack with definition, key characteristics, and historical/background sections.
- Expanded the appearance picker with Rose, Graphite, Lavender, Crimson, Amber, Mint, Nord, Cyberpunk, and Monochrome themes.
- The supplemental encyclopedia pack is cached by the service worker for offline access after it has been downloaded once.


### Custom chat colours
V10 includes offline-saved custom colours for user message bubbles, user text, assistant reply backgrounds, and assistant reply text. Configure them in Settings → Appearance → Chat bubble & text colours.


## V11.1 update

- Added ten new prompt-driven workflows to V11 Feature Studio. These launch prepared requests in the existing Gemini chat; they are not all standalone native applications.
- The offline A–Z encyclopedia now displays Description, Key characteristics and History/Background for topic records. If a verified historical timeline is not present in the stored entry, the page says so rather than inventing dates or events.
- Encyclopedia search includes these fields and continues to display 50 results per page to reduce mobile memory use.
- Online AI generation still requires the configured Gemini API. Offline encyclopedia browsing requires the topic files to have been cached/downloaded on that device.


## V11.2 encyclopedia update

Added 25 beginner-friendly offline encyclopedia topics: Addition, Subtraction, Multiplication, Division, Equivalent Fractions, Decimals, Percentages, Ratio, Integers, Factors, Multiples, Perimeter, Three-Dimensional Shapes, Human History, Prehistory, Ancient Mesopotamia, Shang Dynasty, Coordinate Plane, Human Migration, Middle Ages, Roman Numerals, Rounding Numbers, Archaeology and Historical Sources, plus related introductory topics. Entries include a simple description, key characteristics, historical background and subject label. The encyclopedia now contains 19,427 topic records.


## V11.4 encyclopedia sections
The offline encyclopedia detail page now has dedicated sections for description, characteristics, history/background, what happens, how it works, causes/origins, effects/results, examples, importance, interesting facts and timeline. Sections use saved topic data only; missing information is labelled rather than guessed. Search includes the additional structured fields.


## V11.6 update

V11.6 adds a deduplicated set of additional AI, study, document, diagnostics and offline workflow guides. See `V11-RELEASE-NOTES.json` for the exact additions and limitations. Offline workflows use local material and device capabilities only; Gemini-powered generation still requires an internet connection.


## V11.6 website reading and feature expansion

Dax can attempt to read public HTTP/HTTPS URLs included in a chat message, extract readable text, and send that material to Gemini for analysis. This does not grant access to every site: login-only pages, paywalls, CAPTCHA, JavaScript-only pages, blocked hosts and unsupported files may not work. Retrieved page text is treated as untrusted source content.

The V11 feature catalogue also includes additional guided workflows from the V11.6 expansion. Many are AI-assisted prompt workflows rather than standalone device integrations.

V11.6 adds automatic public website URL reading in chat and expands the V11 workflow catalogue.


## V11.8 update

Adds a 200-item offline/online workflow roadmap, searchable Feature Studio entries, and a browser-local Dax Self-Awareness Engine diagnostic panel covering capability, performance, quality, maintenance and improvement awareness. These workflows are guides rather than 200 standalone applications; online integrations and advanced offline models require their respective services or bundled assets.


## V11.9 update

- Added the complete 350-item advanced online feature roadmap.
- Added new unique workflows to the searchable Feature Studio; existing overlaps are reused.
- Added 10 offline encyclopedia topics for each letter A-Z (260 total).
- Feature Studio cards are guided workflows; external APIs, permissions and native modules must exist before those actions can run.


## V11.9.1 maintenance update (2026-12-07)

- Removed the duplicate V11 tools script include so the feature UI is initialized once.
- Upgraded on-device memory with backwards-compatible saved facts, deduplication, up to 100 entries, explicit remember commands, conservative preference/project/goal capture, and relevance-ranked recall.
- Conversation memory context now ranks saved facts against the latest user message before adding them to the prompt.
- Bumped the service-worker cache version so updated app assets are fetched, and added cleanup for older V11 caches.
- Preserved V11 feature files and encyclopedia data; V10 was used as a comparison/reference rather than overwriting V11's newer implementations.

Validation performed: Node syntax checks for all JavaScript files, JSON parsing for all JSON files, script-reference existence checks, and duplicate script checks. These are static checks only; live Gemini, database, browser voice permissions, and device-specific offline behavior still require runtime testing.


## V12.14 — 15 new workspaces

The New V12 Workspaces launcher adds Dax Command Center, Smart File Manager, Knowledge Graph, Dax Code Assistant, Daily Planner, Dax System Monitor, AI Screenshot Reader, Smart Notes, Dax Translator, AI Diagram Maker, Offline Search Engine, Dax Calculator Pro, Conversation Summarizer, AI File Converter, and Dax Personal Dashboard.

Local-first workspaces store notes, tasks, phrases, and calculation history in this browser. Offline search and knowledge graph use the bundled encyclopedia packs. Dax Code Assistant, translation, and AI summarization prepare prompts for the configured Dax chat model. Screenshot Reader previews an image and hands it to the main chat attachment flow where supported. Device monitoring is limited to browser-exposed information; file conversion supports text-based formats only.

The new module is included in the service-worker shell cache for offline availability.


## V12 media and size update
- AI Image Creator remains available and uses the existing server-side Gemini API key; image creation requires internet and an image-capable Gemini model enabled for that key.
- Video attachments are accepted in chat (MP4, WebM, MOV/QuickTime and MPEG; up to 5.8 MB in the browser UI). Gemini video understanding depends on the configured model/API support and internet access.
- Added Face Tracker: detects faces and follows their approximate on-screen positions in a selected local video. It does not identify people or infer identity. The video is processed in the browser; the detection model is fetched on first use, so first-time setup needs internet.
- JSON knowledge and catalogue files are minified without removing encyclopedia entries, dictionary entries, or feature records. This reduces unpacked text size while preserving the parsed data.
- Face Tracker's JavaScript is included in the service-worker shell. The tracker model itself is not pre-cached and the feature is not available offline until its model has been loaded by the browser.


## Video analysis and face tracking update

- Attach a supported video from the chat's **Attach a file or video** menu (current browser-side limit: 5.8 MB).
- Ask Dax to summarize the clip, describe events, or focus on a timestamp/range such as `00:12 to 00:25`.
- The Face Tracker panel detects and follows face positions locally while the selected video plays. It does not identify people.
- The Face Tracker panel can send the selected clip to chat for Gemini analysis, including a summary or a question about the current playback time.
- Face detection loads its MediaPipe model from the internet on first use. Gemini video analysis also requires an internet connection and a configured Gemini API key. This is uploaded-clip analysis, not a continuous live video call.
- Gemini's ability to interpret a particular video encoding/model can vary; test with a short MP4 first.


## V12.2 Smart Data & Charts
Online chat now detects common statistical questions (percentages, populations, comparisons, rates and trends), requests Gemini Google Search grounding for those questions, and asks Dax to show verified figures with an automatically rendered bar, line, pie or doughnut chart. If the chart library cannot load, the chart data is shown as a table. Current data and source availability depend on Gemini Search grounding and the configured model.
