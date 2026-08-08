# SAA-C03 Exam Prep Web App — Design

## Goal

Turn the existing question dump (`AWS SAA-03 Solution.txt` + `AWS Certified Solutions Architect Associate SAA-C03.pdf`) into a self-contained web app for practicing and mock-testing for the AWS SAA-C03 exam. Used by the repo owner and a handful of friends studying together — no accounts, no shared backend.

## Non-goals

- No multi-device sync of results (each person's history lives in their own browser).
- No login/auth system.
- No server-side component of any kind at runtime.
- No curated keyword/tag taxonomy — search is full-text over question + explanation text.

## Architecture

100% static site, no backend, no database.

- **Frontend:** React + Vite SPA, client-side only (no SSR).
- **Question data:** a single static `src/data/questions.json`, generated once by a build-time script — not generated at runtime.
- **Result/progress storage:** entirely in the browser's `localStorage`. Nothing is sent to any server.
- **Deployment:** Vite build output (`dist/`) published to **GitHub Pages** via a GitHub Actions workflow triggered on push to `main`. No third-party accounts needed beyond GitHub, which the project already uses.

Trade-off accepted: exam history does not sync across devices/browsers for the same person. This was chosen explicitly over adding any backend, to keep the app trivial to deploy and operate.

## Data pipeline (one-time / on-demand build step)

A Node.js script, `scripts/build-questions.mjs`, run manually (`node scripts/build-questions.mjs`) whenever the source dump changes — not part of the app's runtime.

Steps:

1. Extract PDF text with `pdftotext` and split on `Question #N` markers to get, per question: question text and its answer options. About 12.5% of questions are "(Choose two)" / "(Choose three)" questions with 5 or 6 options (A–E/A–F) instead of the usual 4 (A–D); the number of options is derived from that phrasing.
2. Parse `AWS SAA-03 Solution.txt`, splitting on `-----` separator blocks, to get the correct answer(s) and the explanation for each numbered question.
3. Join both sources by question number N, matching the correct option(s) by looking for each option's text as a substring of the answer text (preferring a short, isolated "answer" paragraph when one is identifiable, falling back to the whole block otherwise). A record is only accepted automatically when exactly as many options match as the question's "(Choose N)" phrasing implies. Anything else — no matching txt block, no confident match, or a PDF block missing option text — is written to a review worklist instead of being dropped or guessed.
4. Resolve the review worklist by hand (AWS-knowledge-based curation, following this project's existing convention of fixing/flagging disputed answers by commit — see `AWS SAA-03 Solution.txt`'s git history). Genuinely uncertain cases still get a best-effort answer, marked with a `needsReview: true` flag rather than being excluded, so no confidently-wrong answer is presented as certain but no question is lost either.
5. Auto-assign a `domain` field, one of the 4 official SAA-C03 exam domains, via keyword heuristics against the question + explanation text:
   - `secure` (Secure Architectures) — e.g. encryption, IAM, KMS, security groups
   - `resilient` (Resilient Architectures) — e.g. Auto Scaling, Multi-AZ, backup, failover
   - `high-performing` (High-Performing Architectures) — e.g. latency, caching, read replicas, throughput
   - `cost-optimized` (Cost-Optimized Architectures) — e.g. cost, Reserved Instances, Savings Plans, storage tiering
   This is a best-effort heuristic tag for stats/filtering, not a certified classification — some edge-case mistagging is acceptable.
6. Emit `src/data/questions.json`, an array of:
   ```json
   {
     "id": 1,
     "domain": "resilient",
     "question": "...",
     "options": { "A": "...", "B": "...", "C": "...", "D": "..." },
     "correctAnswer": ["A"],
     "explanation": "...",
     "needsReview": false
   }
   ```
   `correctAnswer` is always an array (length 1 for ordinary questions, 2 or 3 for "Choose two/three" questions) so scoring logic has a single code path regardless of question type.

## Features / screens

- **Dashboard:** quick stats (questions studied, average accuracy, most recent exam score) and entry points into Practice / Exam / Browse.
- **Browse & Search:** full list of questions with a full-text search box (matches question + explanation), a domain filter, and a "bookmarked only" filter. Clicking a question expands it to show the answer and explanation inline.
- **Practice mode:** pick a question pool — all / by domain / bookmarked only / wrong-or-unattempted only. Untimed. Immediate right/wrong feedback and explanation after each answer, with a bookmark toggle available per question.
- **Exam mode:** enter a name (a display label for the history list only, not an account), configure question count and time limit (default 65 questions / 130 minutes, matching the real exam; both are adjustable, and an optional domain filter can narrow the pool). Countdown timer visible throughout; no feedback on correctness until submission (matches real exam behavior); auto-submits when time runs out. Results screen shows score, correct/incorrect count, per-domain breakdown, and a full review of every question with the chosen vs. correct answer and explanation.
- **History & Stats:** list of past attempts (name, date, score, duration) with charts (score trend over time, accuracy by domain, questions studied vs. not yet studied). Clicking a past attempt reopens its results/review screen.
- **Export for AI review:** from any results screen, a button generates a Markdown summary (overall score, per-domain breakdown, and full detail — question, chosen answer, correct answer, explanation — for every missed question), with "Copy to clipboard" and "Download .md" actions, meant to be pasted into an AI chat for feedback.
- **Dark mode:** light/dark toggle, preference persisted in `localStorage`.

## localStorage schema

All keys prefixed `saa_`.

- **`saa_settings`**: `{ theme: "light" | "dark", lastName: string }`
- **`saa_bookmarks`**: array of question ids, e.g. `[12, 45, 201]`
- **`saa_question_stats`**: map of question id → aggregate history, used to build the "wrong or unattempted" pool:
  ```json
  { "12": { "attempts": 3, "correct": 1, "lastCorrect": false } }
  ```
- **`saa_exam_history`**: array of completed attempts (both exam and practice sessions):
  ```json
  {
    "id": "uuid",
    "name": "Quan",
    "mode": "exam" | "practice",
    "startedAt": "ISO timestamp",
    "finishedAt": "ISO timestamp",
    "config": { "numQuestions": 65, "timeLimitMin": 130, "domainFilter": null },
    "score": { "correct": 50, "total": 65, "percent": 76.9 },
    "domainBreakdown": { "secure": { "correct": 10, "total": 15 }, "...": {} },
    "answers": [ { "questionId": 12, "chosen": ["B"], "correct": false } ]
  }
  ```
  `chosen` is always an array, matching `correctAnswer`'s shape in `questions.json`, so a multi-answer question's selection compares as a set rather than a single value.

Every completed attempt (exam or practice) updates both `saa_question_stats` and `saa_exam_history` so the "wrong/unattempted" pool and the history charts stay consistent.

## Deployment & testing

- **Deployment:** `.github/workflows/deploy.yml`, triggered on push to `main`: `npm run build` then publish `dist/` to GitHub Pages. GitHub Pages needs to be enabled once in repo settings (source: GitHub Actions).
- **Testing:** no heavy E2E suite — this is a small personal/friends tool. Instead:
  - The data-build script validates its own output (step 3 above) and surfaces unparseable records instead of guessing.
  - Vitest unit tests for pure logic that's easy to get subtly wrong: score calculation, domain breakdown aggregation, and wrong/unattempted pool selection.
  - Manual browser walkthrough of the main flows (browse/search, practice, exam, export) before considering the app done.
