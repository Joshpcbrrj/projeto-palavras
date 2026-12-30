<!-- Title: type: description (Prompt NN · version). Omit parts that do not apply. -->

## What changes

<!-- Describe the change and why it matters. Link related issues with "Closes #123". -->

## How to test

<!-- List reproducible steps and expected results. -->

### Local evidence

<!-- Include commands, results, coverage and any skipped or blocked checks. -->

## Documentation impact

<!-- Run `npm run docs:impact` after `git fetch origin main`. List the documents this PR updated (feature pages, ARQUITETURA, FORMATO-*, CONTRIBUTING, queue), or write "No impact:" with the reason. Answer each warning ("lição", offline promises, voice limits). CI fails when this section is empty. -->

## Checklist

- [ ] `npm run check` passes, including instructions, documents (`docs:check`), version (`version:check`), lint, formatting, tests and patch coverage.
- [ ] I added or updated tests for the affected behavior.
- [ ] I checked light and dark themes and mobile layouts for UI changes.
- [ ] New interface texts exist in the 8 languages of `UI_LANGUAGES`, with the parity test.
- [ ] New or changed screen flows have end-to-end tests with axe, and the "Repetição no WebKit" check passes. For a changed screen whose spec did not change, I ran `npm run test:e2e:changed -- <name>`.
- [ ] `npm run epubcheck` passes when the Notebook, PDF or EPUB changed, and PDF and EPUB changed together.
- [ ] I added new JavaScript and CSS files to `APP_FILES` in `sw.js`.
- [ ] When a published app file changed, I chose the bump (patch, minor or major) and ran `npm run version:plan` and `npm run version:apply`, so the version matches in `package.json`, both project lines of `package-lock.json`, `APP.versao` in `js/config.js` and `VERSION` in `sw.js`.
- [ ] I updated `CHANGELOG.md` under the release version or “Não lançado” as applicable.
- [ ] Behavior changes update the matching page in `docs/funcionalidades/` and the affected `docs/FORMATO-*.md`.
