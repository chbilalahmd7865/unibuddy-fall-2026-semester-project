# Ask My Notes — two subjects

Open the existing UniBuddy workflow in n8n and use **Open chat**. Type any of these:

- `Math notes: Explain a vector space in simple words.`
- `Why are polynomials of exactly degree 2 not a vector space?`
- `Math quiz`
- `Software notes: What is the difference between interface, architectural and detailed design?`
- `Software quiz`
- `Menu`

The first quiz has three questions, one at a time. Answers may be a letter or the option text. A new subject resets the quiz. Ask for another set to practise the second set of three. A generic notes/quiz request asks you to choose the subject.

## What is loaded

- **Math:** 23 curated explanations and worked-example summaries based on the two supplied vector-space PDFs. Citations use PDF viewer page numbers. Not every exercise is transcribed; for an unrecorded numbered question the bot should ask you to type the full statement.
- **Software Engineering:** concise references based on the two supplied GeeksforGeeks articles, covering testing basics and the software design process. These are not the whole course.
- **Practice bank:** six checked MCQs per subject; three in each quiz.
- The knowledge is bundled inside the workflow, so Google Sheets, a vector database and separate file hosting are not required for this small project.

## Sources

Original PDF names (the PDFs are not uploaded in this repository):

- Vector Space Lecture 6.pdf — 15 PDF pages.
- Lecture 7 Problems related to vector space.pdf — 25 PDF pages.

Software sources:

- [Introduction to Software Testing](https://www.geeksforgeeks.org/software-testing/software-testing-basics/)
- [Software Design Process](https://www.geeksforgeeks.org/software-engineering/software-engineering-software-design-process/)

Scanned/handwritten text was visually reviewed and converted into a curated reference set instead of loading unreliable extracted text. This does not imply a certified transcription. The Math reference explicitly corrects the handwritten calculation 0.2×0.3−1: it is −0.94. A scalar-closure codomain slip is also identified. The nonstandard operations in individual examples are preserved.

## Updating or transferring

Import `UniBuddy-IUB.n8n.json` on the destination n8n installation and connect an AI model credential (or supported Gateway credits). The references and quizzes are already in the workflow's **IUB Knowledge** tool. The tool name is retained to preserve existing connections; it now routes to campus, Math or Software Engineering content.

`Study-knowledge.json` is a readable reference copy. Editing this copy alone does not update the running workflow. Future documents require extraction, checking and updating the tool; there is no automatic student-upload feature in this version.

For class, demonstrate a Math explanation, one subject quiz, and a software-design question. Open the published chat from README.md or use your editor chat for rehearsal. The portable export remains inactive until you configure and publish your own copy. AI answers and memory-based scoring are fallible; rehearse your chosen questions.

