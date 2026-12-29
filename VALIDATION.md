# Validation and limitations

The project was built and checked in n8n Cloud 3.7.5 with Gemini 2.5 Flash. These are observed checks, not guarantees of future responses.

- Campus contact queries retrieved the knowledge tool and returned official contact information and source links.
- A request for current fees/deadlines was directed to official pages instead of receiving an invented amount or date.
- A Math question about polynomials of exactly degree 2 received the correct vector-space counterexample.
- A complete Math quiz correctly marked B, B, C as two correct answers out of three.
- A complete Software Engineering quiz correctly marked B, A, C as three correct answers out of three.
- Production chat accepted consecutive messages without manually executing the editor workflow.
- The Midnight & Champagne theme was inspected on desktop and at 390 × 844 mobile size, without horizontal overflow or overlapping welcome cards.
- After the redesign, production chat still returned the saved first Software Engineering quiz question.

Quiz prompts retrieve the matching bank on every turn because tool results may not persist in conversation memory. This improves consistency but scoring remains model based. Concurrent sessions, ambiguous answers and the second question set were not separately verified.

The Math reference set contains 23 curated entries and six quiz questions. Software Engineering has a separate reference set and six quiz questions. These do not cover the whole syllabus. The live and portable versions contain slightly different paraphrases of the same supported material.

The workflow export is inactive by default and includes no credentials. Gateway quota and credits do not transfer with it. The published demo depends on its n8n Cloud workspace and model quota remaining available.
