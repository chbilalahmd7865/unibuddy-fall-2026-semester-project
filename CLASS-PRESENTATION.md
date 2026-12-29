# Class presentation — about 3 minutes

## Introduction

“UniBuddy is my Fall 2026 semester project. I built it using n8n to help IUB students find campus information, understand selected study notes and practise short subject quizzes.”

## Live demo

1. Open the live chat from the README. Show the welcome cards and premium color scheme. Cards display commands to type; they are not clickable shortcuts.
2. Type `Math notes: Explain a vector space in simple words.` Point out the explanation and source citation.
3. Type `Software quiz`. Answer one question at a time. The first saved set's correct answers are **B, A, C**. Demonstrate the feedback and final score.
4. Type `How do I apply for admission at IUB?` Show the official source links.
5. Type `Study: vector spaces, 3 days, 1 hour per day.` Explain that the schedule is a suggestion.

## Show the backend to your teacher

Open your n8n editor and show the complete workflow canvas:

- **Welcome to UniBuddy:** receives students' messages and provides the hosted chat interface.
- **UniBuddy Assistant:** follows the project instructions and decides when to retrieve references.
- **Gemini Chat Model:** generates the reply using your configured AI connection.
- **Conversation Memory:** retains recent messages for the current session.
- **IUB Knowledge:** supplies the campus, Math and Software Engineering reference sets and saved quiz banks.

Send a demonstration message, then open its execution in n8n to show the input, tool call and final output. Use your own demo conversation when presenting execution data. Never display credentials.

Explain: “The workflow JSON is my portable project source. GitHub stores the files, while n8n runs the backend.”

## Before class

Check the live link, internet connection, n8n workspace availability and AI quota. Bring the workflow JSON on USB and a short recording as backup. An imported copy needs its own AI connection and publication.

## Limitations

“Campus data is a saved snapshot. Only selected study topics are loaded. This prototype has no access to private student records, and AI answers and scoring can make mistakes.”
