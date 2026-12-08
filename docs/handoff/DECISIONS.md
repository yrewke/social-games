# Decisions

## Accepted: owner instructions

- Redesign all current screens for desktop and mobile; center text and simplify the player's next action.
- IREWAK wins visual conflicts. Keep tokens, logo, avatars, Somar size bands, motion, accessibility, and RTL behavior.
- Card backs follow the supplied slate talismans, with octagons and one accent-colored number; no Chinese characters. CSS flip and picked-card feedback respect reduced motion.
- Any member can vote to skip; strictly more than 75% of room members are needed. Only the voter changes their own vote; any member may advance at quorum. Reset votes on turn advance.
- Credit is exactly `Built by IREWAK.` with the logo and About link. Commit on main; never push. Claude tests/deploys rules.

## Implementation choices

- Desktop turn rail plus playing table; grouped two-column setup and lobby; centered mobile stack.
- Optional `skipVotes` uid-to-true map supports rooms created before this change. Voting uses existing transactions/revision/server timestamps. Vote actions carry the observed turn timestamp so transaction retries do not affect a later turn.
- Existing current-player and expired-timer advancement stays available. For 2–4 members, strict >75% requires everyone; this follows the requested threshold.

## Open: Claude verification

Firestore emulator authorization/race checks and rules deployment. No proposal is awaiting owner approval.
