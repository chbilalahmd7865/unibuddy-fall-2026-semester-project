# Standalone edition validation

This replaces the n8n edition as the main website. The runtime consists only of static files and browser-local processing.

Observed checks before publication:

- Five Node tests passed for bundled quiz banks/citations, targeted search and no-match behavior, uploaded text/page citations, word-recall generation/scoring, empty input and saved-note validation.
- JavaScript syntax checks passed.
- Desktop premium dashboard inspected in Chrome.
- Phone layout inspected at 390 × 844: no horizontal document overflow.
- Software quiz B, B, C correctly produced **2/3**, with question 2 marked wrong and the correct explanation/source shown.
- Imported a Biology TXT file using the real file chooser; it appeared immediately in the library with source passages and six revision prompts.
- Reloaded the browser; the saved Biology note remained available from IndexedDB.
- Searched the imported note for the cell membrane; the matching passage and filename citation appeared.
- Started a quiz from that uploaded file and correctly marked a lowercase answer matching the missing word.

Additional file-reader and production checks are recorded after deployment.

Known limitations: no OCR or generative model, keyword search can miss paraphrases, Word equations may be omitted, uploaded-note questions use exact-word recall, and saved notes do not sync across devices. Campus references are a dated snapshot. Internet is needed to open the website. Browser storage availability and GitHub Pages availability are outside the app's control.

File readers: imported a self-authored selectable-text PDF with a PDF-page citation and a self-authored DOCX with extracted passages. Both generated local revision prompts successfully. Uploaded-note study-card navigation opened correctly. These checks do not certify extraction quality for every document.


Production: GitHub Pages build and deploy succeeded for the standalone release. Opened the public HTTPS app under its repository path. Verified campus source results, a session-only PDF upload using the bundled worker, and a three-day study plan. Improved exact-question ranking so the matching campus FAQ appears first. No n8n endpoint is used by this edition.

