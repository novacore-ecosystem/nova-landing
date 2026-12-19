# 2026-12-003 Adopt the renamed packages and the token session
- Status: done
- Created: 2026-12-19
- Done: 2026-12-19
- Commit: ffc9179

## Goal
Run against @novacore-ecosystem/* (foundation 0.2.0) after the breaking redesign.

## Where
package.json, src/app/api/session, src/features/auth, src/i18n or src/shared/i18n.

## Reuse check
Auth and bootstrap now live in the app; foundation no longer ships a session controller.

## Notes
Typecheck clean; login and bootstrap not run against a real backend.
