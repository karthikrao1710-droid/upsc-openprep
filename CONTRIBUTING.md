# Contributing to UPSC OpenPrep

Our mission is accessible, trustworthy, independent study tooling for UPSC aspirants.

1. Read the README and check existing issues before opening a new one.
2. If working on a larger change, discuss it first so others can coordinate.
3. Fork the repository, create a focused branch, make your changes, and run `npm test`.
4. Test the actual UI on desktop and mobile (keyboard navigation is encouraged).
5. Open a pull request with what changed, why it matters, tests, and supporting references when relevant.

## Educational content

Add original, clear, syllabus-linked questions or cards to `src/data.js`. Use unique IDs, valid subject IDs, four plausible choices, a correct answer index (zero-based), and an explanation. Provide reliable references in the PR. Do not copy paid coaching materials, large third-party text, or unverified current affairs. If relevant, explain the date as of which a fact is accurate. Content should be independently checked before release.

## First contribution ideas

- Add five original, sourced practice items on an underrepresented topic.
- Improve support for screen readers and keyboard navigation.
- Expand syllabus checklist while preserving completed-topic IDs and migration compatibility.
- Add a Mains answer-writing journal with self-review prompts.
- Add automated browser interaction tests.
- Improve the backup import validation and migration test coverage.

The project values meaningful contributions rather than count or size of pull requests. Keep contributions honest, transparent, useful and independently verifiable.
