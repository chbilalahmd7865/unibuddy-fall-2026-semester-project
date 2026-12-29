# UniBuddy — Fall 2026 Semester Project

**[Open UniBuddy](https://chbilalahmd7865.github.io/unibuddy-fall-2026-semester-project/)**

A free, standalone study companion for IUB students. This edition runs on **GitHub Pages**, entirely in the student's browser. No n8n, backend server, database service, account, API key or paid model is needed. It remains accessible when the project owner's laptop is off, as long as GitHub Pages is available. Internet is required to open the website.

## What's inside

- Premium midnight, champagne and ivory design, with a responsive phone layout.
- **Ask UniBuddy:** searches saved notes and campus references and returns matching passages with sources.
- **Study library:** 23 curated vector-space topics, Software Engineering testing/design references, and students' own imported notes.
- **Practice quizzes:** six checked multiple-choice questions per course subject, in three- or six-question rounds, with deterministic scoring and answer review.
- **Personal note uploads:** PDF, DOCX, TXT and Markdown files, or pasted text. Start studying immediately without contacting the project owner.
- **Study cards:** recall a topic, then reveal the source text.
- **Study planner:** a suggested schedule based on the selected material, available days and daily time.

## Upload and study your own notes

1. Select **Add your notes**.
2. Choose a file or paste your text. Files must be at most 10 MB; PDFs at most 100 pages. Extracted text is limited to 250,000 characters per note and 20 notes per browser.
3. Choose whether to save the extracted text in this browser for next time.
4. Read your imported passages in **Study library**, use **Study cards**, or select your file in **Ask UniBuddy** to search it.
5. Choose your uploaded file in **Practice quiz** for fill-in-the-blank revision exercises.

Files are processed locally, not sent to a server. When saving is enabled, extracted text is stored in IndexedDB on that browser profile. Notes do not sync between phones or laptops. Remove a collection in the library to delete its saved copy. Clearing this site's browser data also removes saved notes. If storage is unavailable or full, the app uses session-only notes and says so.

## Understand this free edition

This is **source search and revision software, not a generative AI tutor**. It does not solve unseen mathematical problems or infer answers absent from the notes. Search results are excerpts, not guaranteed answers to every phrasing. Upload quizzes remove words from the source text and check exact words, ignoring case and punctuation; they are not verified exam questions.

PDFs need selectable text. Scanned pages, photos and handwritten equations are not OCR-processed. Paste their extracted text instead. Word formatting and equations can lose information. Only upload material you have permission to use.

Campus information is a snapshot checked on **23 December 2026**. Confirm current fees, deadlines, schedules and eligibility on IUB's official website. This is an independent student project, not an official university service.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Accessible app layout and upload/privacy dialogs |
| `styles.css` | Responsive premium theme |
| `app.mjs` | Views, source search, quizzes, planner and local note storage |
| `core.mjs` | Pure search, text splitting and word-recall/scoring utilities |
| `data.js` | Bundled course notes, FAQ snapshot and checked quiz banks |
| `pdf.mjs`, `pdf.worker.mjs` | Local PDF.js text reader |
| `mammoth.browser.min.js` | Local Word text reader |
| `CLASS-PRESENTATION.md` | Presentation script and architecture explanation |
| `VALIDATION.md` | Checks and known limits |

The earlier `UniBuddy-IUB.n8n.json`, reference JSON files and n8n guides remain in the repository as the **legacy implementation**. The GitHub Pages site does not load or depend on them.

## Run and publish

GitHub Pages publishing source: **main branch → /(root)**. The repository's root `index.html` is the entry point. All runtime paths are relative, so the app works under the project URL. There is no build step on GitHub.

For local development, serve this directory using any static HTTP server rather than opening the HTML as a `file://` document. For example, with Python installed, run `python -m http.server 8000` in the site directory and open `http://localhost:8000`.

## Sources and third-party libraries

- Campus: [IUB official website](https://www.iub.edu.pk/) and official links attached to each FAQ.
- Math: curated content from the user-supplied `Vector Space Lecture 6.pdf` and `Lecture 7 Problems related to vector space.pdf`, cited by PDF viewer page. Original PDFs are not included in this repository; not every exercise is transcribed.
- Software: [Software Testing Basics](https://www.geeksforgeeks.org/software-testing/software-testing-basics/) and [Software Design Process](https://www.geeksforgeeks.org/software-engineering/software-engineering-software-design-process/) on GeeksforGeeks.
- PDF.js **6.5.438**, Apache 2.0: see `PDFJS-LICENSE.txt`.
- Mammoth **1.13.1**, BSD 2-Clause: see `MAMMOTH-LICENSE.txt`.

Readers are bundled locally; no external CDN or font service is required at runtime. There are no analytics or model requests. Third-party reference materials retain their respective rights.
