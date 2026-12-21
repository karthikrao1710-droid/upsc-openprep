# UPSC OpenPrep

**[Launch the free study workspace](https://karthikrao1710-droid.github.io/upsc-openprep/)** · [Browse ways to contribute](https://github.com/karthikrao1710-droid/upsc-openprep/issues)

A free, local-first study workspace for aspirants preparing for India's Civil Services Examination (CSE). This independent project is not affiliated with UPSC and does not claim to predict examination questions.

## Version 0.1

- Syllabus-inspired checklist: 40 starter topics across 10 study areas.
- Study task planner; user-created source-linked current affairs and revision notes.
- 16 original foundational multiple-choice questions and explanations, with practice-session accuracy.
- 8 starter flashcards and a simple spaced-review scheduler.
- Local browser storage with JSON backup, import and reset.
- Responsive interface; no authentication, API key, external database, analytics, or runtime dependency.

**Scope:** This is a starter tool, not a complete syllabus or exam simulator. Question difficulty is introductory. Current affairs are recorded by the user, not fetched automatically. Verify the official notification for your own exam year. Individual topics are paraphrased from the broad categories in the [2026 UPSC notice](https://upsc.gov.in/uploads/2026/05/Civil-Services-Preliminary-Examination-2026-Notice-E.pdf).

## Run locally

Clone the repository, or extract the source archive. From the root directory:

```sh
python3 -m http.server 8000
```

Visit `http://localhost:8000` in your browser. Alternatively, open `index.html` from the extracted folder. There is no network dependency for studying; resource links require internet. Browser data is tied to the origin and browser profile; export backups before changing devices or how you open the app.

### Tests

Node 18+:

```sh
npm test
```

### Deploy

Host the static root on GitHub Pages: select Settings → Pages → deploy from a branch, then choose the root of the default branch. No build step is required. Do not commit personal study backups.

## Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md). We welcome accessibility improvements, original syllabus-aligned questions with reliable references, translations, planner features and transparent corrections. Keep all submissions meaningful and respect maintainers' time. Never submit spam PRs or copied coaching material.

## Roadmap

- v0.2: Expand and independently review question bank; source metadata per question; topic-based practice.
- v0.3: Add Mains answer-writing journal, optional subject tracking, and bilingual accessibility support.
- v0.4: Improve import/export, local search, keyboard accessibility, and provenance.
- Review telemetry only if the community requests it; keep privacy-first defaults.

## License

MIT for original project code and original educational content. Linked resources remain subject to their respective terms. Do not add copyrighted third-party material without permission.
