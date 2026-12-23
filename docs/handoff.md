# Current handoff

This file is one replaceable checkpoint for another AI agent or session. It does not assign work or replace [AGENTS.md](../AGENTS.md). Detailed evidence belongs in linked files, not copied logs.

## Current checkpoint

- **Task/status:** Aligning the Week 7 account preview with the original slide; content now follows the speaker-note example, browser verification remains blocked by dependency metadata.
- **Scope:** Two independent packages, `microservices/` and `web/`; shared English documentation.
- **Branch:** `Act1-3`; verify the actual checkout before continuing.
- **Changes in progress:** `web/src/routes/week7/account/+page.svelte` matches the slide's speaker-note example: it says the URL can be opened before demo sign-in and that the page has no personal data or authorization check.
- **Verification:** `bunx --no-install @sveltejs/mcp svelte-autofixer src/routes/week7/account/+page.svelte` reported no issues. The earlier Playwright run passed 12 of 17 tests; 5 failures were caused by the missing `/week7/account` route. After adding the route, browser tests could not run because Bun reported corrupted bin metadata and an `EBUSY` reinstall failure for `@rolldown/binding-win32-x64-msvc`.
- **Blockers:** Repaired dependencies are required before the Vite build and focused Week 7 Playwright suite can be rerun.
- **Next action:** Repair or replace `web/node_modules`, especially `@rolldown/binding-win32-x64-msvc`, then run `bun install --frozen-lockfile` and `bun run test:e2e -- e2e/week7-routing-load.spec.ts`.

## Resume

At the repository root:

```sh
git status --short --branch
git rev-parse HEAD
```

Compare the branch, commit and working changes with the checkpoint and latest user instruction. Preserve unrelated changes. Open only the task-relevant canonical docs, code and evidence. Rerun checks when relevant code or the execution environment has changed.

## Replace this checkpoint before pausing

Record the task and acceptance criteria; status (active, blocked or completed); authorized scope; branch and last observed commit; changed/uncommitted paths; decisions needed to continue; exact checks with actual results and evidence paths; blocker; and one concrete next action. Identify uncommitted work separately from the observed commit.

Keep one checkpoint. Move a completed cross-scope request to [Change Requests](change-requests/index.md) and its numbered archive record. Do not append chat transcripts or old checkpoints here.
