Last refreshed: 2026-12-08 by Codex

# Progress

Implemented responsive landing/About, setup, game, online room components, and all status screens. See `DESIGN.md` for the change list and audit context.

Skip voting touches `src/game/engine.ts`, its tests, `src/services/rooms.ts`, `src/hooks/useRoomGame.ts`, the controller/UI, and `firestore.rules`. The map is `skipVotes: { [uid]: true }`; threshold is `votes * 4 > members * 3`. Every turn advance empties the map. No rules were deployed.

Final checks: `npm run check` passed with 0 errors/warnings/hints; `npm test` passed 16 tests; `npm run build` passed (six static pages), with a client chunk over 500 kB advisory. `git diff --check` passed. No dependencies, brand tokens, logo, or avatar assets changed.

Browser audit: local Chromium; all 13 Arabic online mock states at 1440px/390px; five English dark states at both widths. No horizontal overflow; 320px turn at 200% root text size also fit. Local setup/start/pick/reveal/next passed at desktop/mobile. Normal reveal rotated 180 degrees; reduced motion removed animation/transform. Fixed reversed RTL fraction, hidden mobile timer, and same-hash retry. Temporary audit fixtures removed before final checks.

Next steps:
1. Claude: inspect the latest main commit and run Firebase emulator cases (self-vote, withdrawal, impersonation, outsiders, strict threshold, turn reset, stale/concurrent writes, late admission).
2. Claude: deploy rules only through the owner's authorized workflow. Nothing was pushed or deployed in this session.
