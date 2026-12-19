# Current handoff

This file is one replaceable checkpoint for another AI agent or session. It does not assign work or replace [AGENTS.md](../AGENTS.md). Detailed evidence belongs in linked files, not copied logs.

## Current checkpoint

- **Task/status:** **Verified in WSL Ubuntu** — Week 6 Web `.svelte` components, `/week6-preview`, `/week6`, and `e2e/week6-resource-list.spec.ts` pass `svelte-autofixer`, `eslint .`, `svelte-check`, `vite build`, `bun test`, and Playwright E2E; `microservices/` passes `bun run check`. Stray gitignored root `node_modules/` (Windows leftovers from Dec 9 without a root `package.json` or `$app`) has been removed.
- **Scope:** Working tree on branch `week5` covering `microservices/` (Week 6 CRUD + Week 7 auth fixes) and `web/` (Week 5 + Week 6 Web Action 1–3). No Git commit or push performed.
- **Branch & observed commit:** `week5` at `9bef535` (`init week5`).
- **Uncommitted changes:**
  - `microservices/`: restored Week 6 (`drizzle/0001_equal_squirrel_girl.sql`, `drizzle/meta/0001_snapshot.json`, `drizzle/meta/_journal.json`, `src/products.ts`, `src/product.ts`, `test/product.test.ts`), merged routes in `src/app.ts`, added TypeBox schemas and full 6-test coverage in `src/auth.ts` & `test/auth.test.ts`.
  - `docs/microservices/`: restored Week 6 evidence (`week6-action2-evidence.md`, `week6-action3-smoke-test.md`, `week6-action3-test-results.md`, `week6-checkpoint-record.md`), updated `act-3_เอมมี่_29.md`, added `week7-team-auth-plan.md`.
  - `web/`: added `static/week6/resources.json`, `src/lib/week6/resource.ts`, `src/lib/week6/resource.test.ts`, `src/lib/week6/ResourceList.svelte`, `src/routes/week6-preview/+page.svelte`, `src/routes/week6/+page.svelte`, `e2e/week6-resource-list.spec.ts`; updated `src/routes/+page.svelte` with links to `/week5`, `/week6-preview`, `/week6`.
  - `docs/web/`: normalized line endings in `week5-project-flow.md`, added `week5-mock-contract.md` (existing untracked), `week6-component-plan.md`, `week6-mock-contract.md`, `week6-checkpoint-record.md`, plus existing uncommitted `week5-checkpoint-record.md`.
- **Verification (WSL Ubuntu, Bun 1.4.2, post-cleanup):**
  - `microservices/`: `DATABASE_PATH=/tmp/ms-check.sqlite bun run check` -> exit `0` (`eslint .`, `tsc --noEmit`, `bun test` **25 pass, 0 fail**). Prior live `curl.exe` smoke test -> `/health` `200`, `/api/v1/Product` `200`, `/api/v1/week7/demo/*` `401`/`200`/`403`/`200`.
  - `web/`: `bun run check` -> exit `0` (`eslint .`, `svelte-kit sync && svelte-check --tsconfig ./tsconfig.json` **0 errors and 0 warnings**, `vite build` SSR + client, Playwright E2E **15 passed**); `bun test src/lib/week6/resource.test.ts` -> **5 pass, 0 fail**.
  - `web/` Svelte autofixer (`bunx --bun @sveltejs/mcp@0.1.26 svelte-autofixer <file> --svelte-version 5`): `issues: [], suggestions: []` on `src/routes/+page.svelte`, `src/routes/+layout.svelte`, `src/routes/week5/+page.svelte`, `src/routes/week6/+page.svelte`, `src/routes/week6-preview/+page.svelte`, and `src/lib/week6/ResourceList.svelte`.
- **Environment caveat:** Opening the repository directly on Windows over UNC path (`\\wsl.localhost\Ubuntu\...`) triggers false `Error in vite.config` / `Failed to resolve entry for package "vite"` diagnostics in `svelte-check` / Svelte LSP and fails `.bin/*` shims (`node_modules/.bin/*` are Linux symlinks installed from WSL, and Windows has no `node`). Open the folder in **Remote - WSL** instead.
- **Next action:** Reopen the workspace in **Remote - WSL** (`/home/emmy/Scaffold-Microservice-and-Web-Development`) to clear Windows UNC editor diagnostics, then optionally run `bun run dev` in `web/` for manual browser inspection of `/`, `/week5`, `/week6-preview`, and `/week6`, and commit when ready.

## Resume

At the repository root:

```sh
git status --short --branch
git rev-parse HEAD
```

Compare the branch, commit and working changes with the checkpoint and latest user instruction. Preserve unrelated changes. Open only the task-relevant canonical docs, code and evidence. Rerun checks when relevant code or the execution environment has changed.
