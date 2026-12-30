# UniBuddy — presentation guide

Open the [standalone website](https://chbilalahmd7865.github.io/unibuddy-fall-2026-semester-project/).

## Introduce it

“UniBuddy is my Fall 2026 semester project: a browser-based campus and study companion. It runs on free GitHub Pages, so my laptop does not need to stay on. Students can use the built-in notes or add their own files directly.”

## Three-minute demonstration

1. Show the premium dashboard and clickable feature cards.
2. Open **Ask UniBuddy**. Ask `What is a vector space?` Point to the source passages and PDF-page references. Explain that this edition searches provided content; it is not a generative AI model.
3. Open **Practice quiz → Software Engineering → Start my quiz**. The first three correct answers are **B, A, C**. Show the immediate explanation, deterministic score and result review.
4. Open **Add your notes** and import a short PDF or photo. Select **Handwritten English** for handwritten pages. Compare the recognized text with the original scan and correct any errors before saving. Explain that the browser processes the file on the student's device.
5. Open the new collection's study cards, then start its missing-word revision quiz. This demonstrates how a student can add material without waiting for an administrator.
6. Open the campus guide and ask `How do I apply for admission?` Show official links and the snapshot notice.

## Show how it works

Open the repository and explain these files:

- **index.html / styles.css:** interface and responsive premium styling.
- **data.js:** the saved Math, Software Engineering and campus references.
- **core.mjs:** keyword search, passage splitting, revision prompts and exact-answer scoring.
- **app.mjs:** view changes, quiz state, file readers and IndexedDB storage.
- **pdf.mjs / mammoth.browser.min.js:** open-source readers used to extract text locally.

Architecture: **GitHub Pages serves files → student's browser runs UniBuddy → local library stays on that browser**. No n8n execution is involved. The old n8n workflow remains in the repository for comparison.

## Be clear about limits

The free version searches matching source text. Campus information comes from a saved snapshot. Review scan transcripts, especially handwritten equations, before using them in word-recall exercises. Saved notes are available in the same browser until the user removes them or clears the site's data.

Before class, open the link on your phone, test a file with selectable text and keep a short screen recording as backup.
