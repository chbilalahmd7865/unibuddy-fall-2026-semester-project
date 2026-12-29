# UniBuddy — Fall 2026 Semester Project

An IUB campus and study companion built with **n8n**. UniBuddy answers campus questions, explains supplied Math and Software Engineering references, runs short practice quizzes and suggests study plans.

**[Open the live UniBuddy chat](https://bilalahmd.app.n8n.cloud/webhook/a5e46b52-1983-4c57-8c03-a24ef2186502/chat)**

The live demo is hosted on n8n Cloud. Availability depends on the workspace subscription, workflow status and AI quota. GitHub stores the project files; it does not run the chatbot backend.

## Features

- **Ask My Notes:** vector spaces and Software Engineering testing/design topics.
- **Subject quizzes:** six saved MCQs per subject, presented three at a time with feedback and a score.
- **Campus guide:** 16 saved IUB FAQs with official source links.
- **Study planning:** suggested schedules based on available time.
- **Premium theme:** midnight navy, champagne gold and ivory; responsive welcome cards and a refined chat composer.

## Import and run

1. Download `UniBuddy-IUB.n8n.json` from this repository.
2. Open your n8n workspace and import the workflow JSON from a file.
3. Configure the **Gemini Chat Model** with your own supported credential or gateway connection. No API key is included.
4. Open the editor chat and try `math notes`, `math quiz`, `software quiz` or `campus`.
5. Test your copy, then publish/activate it according to your n8n version. Use the production chat URL shown by **Welcome to UniBuddy**. A new installation has its own chat URL.

The export is inactive by default. It was built and checked with n8n 3.7.5; other versions or model providers may need adjustments.

## Backend workflow

```mermaid
flowchart LR
    Chat[Welcome to UniBuddy: Chat Trigger] --> Agent[UniBuddy Assistant]
    Model[Gemini Chat Model] -. language model .-> Agent
    Memory[Conversation Memory] -. session history .-> Agent
    Knowledge[IUB Knowledge: campus, math, software] -. reference tool .-> Agent
```

The assistant retrieves bundled references through the knowledge tool. It retrieves the active question bank on every quiz turn. Conversation memory helps track the subject, question position and score. Scoring is model based and can make mistakes.

## Project files

| File | Purpose |
| --- | --- |
| `UniBuddy-IUB.n8n.json` | Importable workflow, including prompts, reference tool and theme |
| `premium-theme.css` | Midnight & Champagne chat styling |
| `Study-tool.js` | Readable study-reference tool code |
| `Study-prompts.txt` | Assistant instructions |
| `Study-knowledge.json` | Editable reference copy of study topics and quiz banks |
| `IUB-knowledge.json` | Editable reference copy of campus FAQs |
| `CLASS-PRESENTATION.md` | Short demo script and backend explanation |
| `STUDY-GUIDE.md` | Supported topics, examples and sources |
| `VALIDATION.md` | Observed checks and limitations |

Editing a reference copy does not automatically update an imported or published workflow. Update the corresponding tool content in n8n as well.

## Sources and scope

Campus information comes from [IUB's official website](https://www.iub.edu.pk/) and linked official pages. It is a saved snapshot, not live scraping. Confirm current fees, deadlines and other changing details with IUB.

Math coverage is a curated reference set from the supplied `Vector Space Lecture 6.pdf` and `Lecture 7 Problems related to vector space.pdf`. Original PDFs are not included in this repository. Not every exercise or syllabus topic is covered.

Software Engineering references:

- [Software Testing Basics — GeeksforGeeks](https://www.geeksforgeeks.org/software-testing/software-testing-basics/)
- [Software Design Process — GeeksforGeeks](https://www.geeksforgeeks.org/software-engineering/software-engineering-software-design-process/)

This is a student class prototype, not an official university service. It contains no private student records or API keys. AI answers and quiz scoring require human review. Third-party source materials retain their respective rights.
