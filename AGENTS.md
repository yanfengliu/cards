# AGENTS.md — cards

## What this is

A single-player roguelike deckbuilder: tactical card combat on a board, fought across a branching run, with a class layer that changes what a deck can become. `docs/design/` is the design of record; `docs/work/` holds the rounds that produced it.

Non-goals: multiplayer, live-service economy, real-money purchases, and a collection metagame. One player, one run. There is no raster art pipeline either, but that is a consequence rather than a goal — card art is a heraldic blazon in the card's own data, rendered to SVG by code, so there are no image assets to pipeline. See `ARCHITECTURE.md`.

Stack: TypeScript on Node 24 (`.nvmrc`), browser front end. Node runs the `.ts` sources directly by stripping their types, so there is no build step and no compiled artifact to fall out of sync. What exists today is a whole run playable in the browser: a headless deterministic rules engine (`src/engine/`) under a run layer (`src/run/`), both fed by data in `src/content/` and measured headlessly by `src/sim/`, drawn by an SVG heraldry renderer (`src/render/`) and played through the browser UI in `src/ui/`. A run starts at a class pick, crosses three acts of branching map with fights, rewards, sigils, shops, events and rests, and can earn unlocks that widen the pool every later run drafts from. Gates below say what exists today; each grows its real command in the same commit that introduces the tool, and a Gate is never written ahead of the command that satisfies it.

This repo's own rules live in [docs/policies/local-rules.md](docs/policies/local-rules.md). They add repository constraints consistent with the fleet constitution below.

<!-- FLEET-CANON:BEGIN sha=8b44e3e9b42d generated from ../fleet/FLEET.md by `npm run sync-canon` — do not edit inside this block; this repo's own rules go in docs/policies/local-rules.md -->
## Fleet constitution

Local rules cannot weaken `../fleet/FLEET.md`. [R13]

- Main agent owns delivery. Use subagents for independent work when they save main-thread tokens or improve speed or quality. Summarize bulky results. Keep small or tightly coupled tasks local. [R2, R3]
- `main` in primary checkout only. No side branches or linked worktrees. Check status first. Commit only your paths. Never revert or overwrite others' work. [R7]
- Push small coherent commits directly to `main`. Ask before force-pushing, history rewrites, deploying/publishing, major architecture/dependency/format/security changes, external actions or rule edits (propose in `../fleet/canon-candidates.md`). [R8, R14]
- Pass fast checks on intermediate commits. Pass full gates and inspect outgoing commits before push. Follow CI to completion. [R14, R15]
- Batch independent reads. Script routine work or lower effort. Back off after empty polls. At milestones trim stale context, keep evidence. [R5, R6]
- For substantial or high-risk changes, use independent review when available. Review the exact revision against the task's criteria; `../fleet/docs/skills/multi-cli-review.md` provides the review mechanics. [R10]
- Desktop only unless specified. Verify visuals headlessly at full resolution. Stop after 5 failed attempts per root cause. [R11, R16]
- Test or lint invariants and owner defects. Log owner defects in `docs/learning/defect-register.md`. Gitignore raw output. No binaries >512 KiB, files >1 MiB or `docs/devlog/`. Keep multi-session plans/reviews in `docs/work/`. [R9, R17, R23, R24]
- Node 24 baseline; plain words, one line per paragraph. Reviewers never hardcode CLI versions or model IDs; use the latest flagship model at highest thinking effort with fallback per `../fleet/docs/skills/multi-cli-review.md`. [R25, R28, R29]
<!-- FLEET-CANON:END -->

## Gates

- **`npm run gates`** runs the full gate chain in order (`typecheck`, `gate:boundaries`, `gate:banned-apis`, `gate:work-plans`, `test`, `verify`, `verify:run`); each gate's bounds live in its own source header and `package.json`.
- **`npm run audit`** (`npm audit --audit-level=high`) is the dependency-audit gate; re-run it on any dependency change.
- **No lint or format gate** is installed in this repo; do not cite one until a real command exists.
- A change to `docs/design/` restates the affected rule as a concrete play example — the exact sequence, the numbers, the resulting board — because a mechanic that cannot be walked through by hand is not yet specified.
- Simulation runners: `npm run measure`, `npm run measure:run`, and `npm run measure:ablate` are the first probe for any balance or rules question.

## Invariants & boundaries

- **The rules engine is headless and deterministic.** Given a seed and an ordered list of player actions, a match replays to a byte-identical final state. Rendering, animation, input, and timing live outside it and may not be imported by it. Every balance claim is a seeded batch through this engine, never a hand-played impression.
- **Card behavior is data plus a named effect, never bespoke branching.** A new card that needs a new `if` in the resolver is a signal the effect vocabulary is missing a verb — add the verb.
- **The resolver owns ordering.** Triggers, deaths, and queued effects resolve in one documented order in one place. A card may not reach around it to mutate state directly.
- **Numbers live in data, not in code.** Costs, stats, weights, and curves sit in tracked data files a balance pass can diff.
- Locally high-risk, so it escalates to independent review (`../fleet/docs/skills/multi-cli-review.md`): the resolver's ordering rules, the RNG and seeding path, save/replay format, and any change to `AGENTS.md` or `docs/design/`.
- Save and replay compatibility is a contract: a format change ships with a migration and a fixture of the old format that still loads.

## Conventions

- One card, one entry, one id. Ids are stable forever — a rebalanced card keeps its id, a redesigned card gets a new one, and ids are never reused.
- Design docs state a mechanic's *purpose* — the decision it puts in front of the player — alongside its rules. A mechanic with no decision attached is a candidate for deletion.
- `README.md` stays user-facing: what the game is and how to run it.
- `ARCHITECTURE.md` holds module boundaries, the resolution-queue contract, and the balance metrics. `docs/design/` holds the game; `ARCHITECTURE.md` holds what builds it. A change to module boundaries or the resolver's ordering belongs there, not in a work-unit plan.
