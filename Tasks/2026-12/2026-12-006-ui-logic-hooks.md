# 2026-12-006 Split render and logic into use<Name> hooks
- Status: done
- Created: 2026-12-20
- Done: 2026-12-22
- Commit: see git log (refactor(ui), refactor(structure))

## Goal
Every component file with logic gets a sibling `use<Name>.ts` hook that holds state, effects, queries and handlers; the component only renders. Rule: nova-core local-docs/platform/frontend-ui-logic-split.md.

## Where
Components with 3 or more hook calls first, then smaller ones when they hold logic. Providers and `app/` layout files are left alone.

## Reuse
No new shared code; hooks live beside their component.

## Notes
Behavior must not change. typecheck, lint and tests pass before commit.

## Progress 2026-12-21
ChatWidget split. Providers left alone by rule.
Structure refactor done: folder per component with index, children nested, shared variants grouped. Not moved: features/*/api/*.queries.ts stay (TanStack hooks, not API services).
