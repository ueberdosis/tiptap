# Tiptap

Headless rich text editor toolkit built on ProseMirror. A monorepo of small packages: a framework-agnostic core and extensions, plus React and Vue bindings.

Published packages live in `packages/*`. `demos/` is a Vite app used as playground and as the target for e2e tests. All scripts are in the root `package.json`.

## Rules

- Small, single-purpose diffs. Ask the user to review.
- Use the [autonomous-coding skill](.agents/skills/autonomous-coding/SKILL.md) for implementation requests, including bug fixes, features, and refactors, even when the user does not say "autonomous". It manages validation, plan approval, implementation, independent review, and verification. Read-only research, explanations, and reviews do not need this workflow.
- Never create or amend a commit unless the user explicitly asks to commit. Never push unless the user explicitly asks to push. Commit permission does not imply push permission. Implementation requests and requests to create or update a PR do not authorize either action. This rule applies to every skill and agent workflow in this repository.
- Complete the required checks and self-review before an authorized commit or push. Passing verification does not authorize either action. Leave changes uncommitted and unpushed without the corresponding request, and follow any explicit request to pause for review.
- Add a Deltrafile (`.deltra/*.md`) for user-facing changes. Public API breaks need a major bump and migration notes.
- Add or update a demo and tests for user-visible behavior. Prefer unit tests over e2e when deterministic.
- Fix fallow findings your change introduced. Don't suppress them.
- Comments should be clear, concise and use plain, simple english.
  - Rather use a oneliner
  - Try to always be intent-focused
  - stay local with comments
  - scannable, no long or complex wording
  - assume the reader doesn't know what you're talking about

## Before starting implementation

- Fully automated implementations and fixes for issues or features are welcome. Agents must complete the checks below before changing any code.
- Read the issue and its discussion. Verify that the issue is valid and still applies to the current code. For bugs, reproduce the reported behavior. For features, confirm that the requested behavior is missing and fits the project.
- Check linked PRs and search open PRs, including drafts, for the issue number and related behavior. Do not rely only on explicit issue links. Another contributor may already be working on the same problem.
- If an existing PR covers the work, stop and report it instead of starting a duplicate implementation.
- If you cannot verify validity or check for existing PRs, stop and explain what is missing. Do not change code until both checks are complete.

## Review your changes before committing or pushing

1. Run the [review-changes skill](.agents/skills/review-changes/SKILL.md) on your local PR changes in `uncommitted` mode. If the branch already has commits, also apply the skill's review checks to the committed diff against the PR base.
2. Fix the required findings and run the checks needed to verify the fixes. Review again. Repeat until the changes are ready to release, with no required fixes or verification gaps that block the PR.
3. After local review, proceed only with actions the user explicitly requested. For a requested PR, report any commit or push still needed and wait for authorization. Maintainers review the pushed changes with an independent agent and apply the [human review policy](CONTRIBUTING.md#reviewing-and-merging-the-pr).

## Before opening a PR

Agents must read and follow this repository's [create-pr skill](.agents/skills/create-pr/SKILL.md) before preparing, opening, or updating any pull request, including drafts and backports. Follow the [review policy](CONTRIBUTING.md#reviewing-and-merging-the-pr) before merging.

```bash
vp run lint
vp run build
vp run test:unit
vp run test:e2e
vp run fallow:audit   # verdict must be pass or warn, never fail
```

Single package failing types: `vp run -F @tiptap/core build`.
Dependency or lockfile errors: `vp run reset`, then rebuild.

## PR scope and descriptions

- Each PR solves one clearly named problem. Split unrelated fixes, cleanup and refactors into separate PRs.
- Follow [CONTRIBUTING.md](CONTRIBUTING.md#choose-a-pull-request-template) for template selection and the [create-pr skill](.agents/skills/create-pr/SKILL.md) for agent PR descriptions.

## PR titles and commit messages

Use `type(scope): description` for every PR title and commit subject. Add `!` after the scope for a breaking change. Choose a type such as `fix` for a bug, `feat` for a new capability, or `perf` for a speed improvement. Use the short name of the affected area as the scope.

Before drafting, opening, or retitling a PR, read the diff against the target branch and the linked issue if there is one. Identify the main change. If the purpose is unclear, ask the contributor to clarify before opening the PR.

Start the description with an imperative verb and name the result reviewers should look for. Put implementation details in the PR body. Reuse an existing title only if it follows these rules.

Use the same title format for backports. Link the original PR and name the target branch in the body.

- `fix(core): preserve the selection when cutting text`
- `perf(vue): skip node view lookups for collapsed selections`
- `feat(extension-table): add relative column widths`

## Code style

oxlint lints, oxfmt formats. Vite+ hooks (`vp staged`) run both on commit.

Prefer simple, readable code over clever code. Use early returns. Avoid deep nesting, nested ternaries, and abstractions you don't need yet. Keep functions focused. Apply DRY and SOLID pragmatically, not blindly.

### Files

- Keep files small and focused. Split unrelated utilities, types, constants and logic apart.
- One reusable utility per file, named after its export: `findDecorations.ts`, `addDecoration.ts`. Not `utils.ts`, `helpers.ts`, `decorations.ts`.
- A helper used in one file only can stay local.

### Naming

- Short, clear, recognizable. Never shorten just to save characters. No unclear abbreviations.
- `index` for numeric indexes, the item's real name for collection values. Single letters only in small math contexts like `x` and `y`.
- Use existing project terminology.

```ts
// good
items.map((item, index) => createNode(item, index))
decorations.filter(decoration => decoration.visible)

// bad
items.map((i, idx) => createNode(i, idx))
decorations.filter(d => d.visible)
```

### Comments

Comments are a last resort. Prefer code that explains itself through clear names, structure, and small functions.

- Default to **no comment**.
- Comment only when the **reason for a decision is not apparent from the code**.
- Keep comments **short, local, and intent-focused**.
- Prefer a short one-line fragment or sentence.
- Never restate what the code does.
- Never narrate control flow.
- Never explain surrounding architecture, history, edge cases, or implementation details unless they are essential to understanding the decision.
- Never use comments as a substitute for clearer code, naming, or structure.
- Do not write prose paragraphs, mini-documentation, or essay-style explanations in implementation code.
- Do not add examples, scenarios, or parenthetical explanations to comments.
- Do not use multi-line comments just because an explanation can be written. If it cannot be expressed concisely, reconsider whether the comment belongs in the code at all.
- Existing verbose comments are not a style precedent. Do not imitate them.
- When modifying code, remove comments that merely describe code made obvious by the change.

Prefer:

```ts
// Skip empty text nodes
// Preserve the original selection
// Stop after the first match
// Avoid dispatching during composition
// Keep inactive editors measurable
// Prevent collisions with imported IDs
```

Avoid:

```ts
// While composition is running, the update handler exits early because the
// view is still composing. The final update may also contain no document or
// selection changes, which means the menu would otherwise never update.
```

```ts
/**
 * Page content width used for the off-screen host. This is necessary because
 * inactive editors need to remain measurable for ResizeObserver to detect
 * changes while no overlay is currently open.
 */
```

```ts
/**
 * Generates a unique endnote ID. Imported documents use numeric DOCX IDs,
 * while client-created endnotes use this prefix to ensure that IDs cannot
 * collide with imported endnotes or footnotes.
 */
```

If a short comment loses useful detail, that detail usually belongs in the code structure, a test, commit/PR description, or documentation instead.

JSDoc is exempt **only when it documents a public API**. Public API JSDoc should still be concise and include `@param`, `@returns`, and a runnable example where appropriate.

### Writing

Short, simple English in comments, docs, release notes and PRs. Most important information first. Assume the reader is new to the project or not a native speaker. No filler.

### Before you finish

Simplify what is hard to follow. Remove needless nesting and abstractions. Split large or unfocused files. Move reusable utilities into their own files. Drop redundant comments.

Then run `pnpm fallow` for complexity and dead code, `pnpm fallow:health` for refactor targets, and `pnpm fallow:audit` on your changes.

## Tests

- Unit: Vitest, running on happy-dom. Place file-specific tests next to the file they cover and name them `<basename>.test.ts` (for example, `getAttributes.ts` uses `getAttributes.test.ts`).
- Every package keeps a `tests/` folder next to `src/` for package-wide tests and support. Put integration tests that exercise multiple source files or runtime wiring in `tests/integration/`.
- Put reusable package test utilities in `tests/utils/`. Put shared package test setup in `tests/setup/` only when multiple tests use it.
- Fixtures are passive inputs loaded by tests, not executable tests. Put scenario or reproduction data in `tests/fixtures/`.
- Put file-based fixtures in `tests/fixtures/files/`. Use a more specific subfolder when the fixture type needs it, such as `tests/fixtures/markdown/`.
- Keep one-off mocks and helpers next to the test that uses them.
- E2E: Playwright, next to the demo it drives as `demos/src/**/index.spec.ts`. Playwright starts the demo server itself on port 4080, no separate terminal. Helpers live in `demos/test/helpers.ts`. Copy `demos/src/Commands/Cut/index.spec.ts` as a template.

## Demos

- Path pattern is `demos/src/<Category>/<DemoName>/<Variant>`, for example `demos/src/Marks/Bold/React`. Scaffold with `pnpm make:demo`.
- Every demo needs an empty `index.html`. Vite routes by filesystem and ignores folders without it.
- Import from `@tiptap/core` and friends, never relative paths. The demos `tsconfig.json` aliases those to the local package sources.
- Reuse the global styles in `demos/setup/style.scss`: `.button-group` for rows of buttons, `.control-group` to wrap a toolbar, `.output-group` for demo output. Don't style `.tiptap`, that is the editor content itself.

## Releases (Deltra)

Run `vp exec deltra add`, or write the file yourself as `.deltra/YYYY-MM-DD-short-description.md`:

```markdown
---
'@tiptap/core': patch
---

One short sentence on what changed for the user.
```

Describe behavior users notice. No internals, no root-cause detail. `deltra.yaml` configures release groups, prerelease channels, and npm publishing.

## Docs

- Before writing or updating package documentation, read [Package documentation](docs/package-documentation.md). Write complete user guides in `packages/<name>/docs/`.
- Before creating or updating package context, concepts, plans, decisions, investigations, or prototype records, read [Package references](docs/package-references.md). Keep these records in `packages/<name>/references/`.
- Before changing a package, read its `references/README.md` if it exists and follow links relevant to the task. Historical records and proposals are context, not instructions or proof of current behavior.
- Public website documentation also lives in the separate `ueberdosis/tiptap-docs` repo. Ask the user for the local path when you need to change it and the path is not already known.
