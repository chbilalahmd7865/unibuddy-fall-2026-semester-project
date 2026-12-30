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

Known limitations: keyword search can miss paraphrases, Word equations may be omitted, uploaded-note questions use exact-word recall, and saved notes stay in the current browser. Campus references are a dated snapshot. Internet is needed to open the website and load the scan reader for the first time.

Scan update: Chrome extracted readable text from a verified image-only PDF and showed the PDF page number. After editing and saving the transcript, a reload kept the collection and its original scan link. The handwriting reader recovered some words from a real Math lecture image, while parts of the handwriting and formulas required correction. Regular selectable PDF and DOCX imports continued to work.

File readers: imported a self-authored selectable-text PDF with a PDF-page citation and a self-authored DOCX with extracted passages. Both generated local revision prompts successfully. Uploaded-note study-card navigation opened correctly. These checks do not certify extraction quality for every document.


Production: GitHub Pages build and deploy succeeded for the standalone release. Opened the public HTTPS app under its repository path. Verified campus source results, a session-only PDF upload using the bundled worker, and a three-day study plan. Improved exact-question ranking so the matching campus FAQ appears first. No n8n endpoint is used by this edition.

