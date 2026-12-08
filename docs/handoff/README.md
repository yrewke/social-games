# Start here

Social Games is an Astro/React bilingual question game. Read `PRODUCT.md`, `DESIGN.md`, then `DECISIONS.md`, `PROGRESS.md`, and `SESSION.md` here.

Use `npm run check`, `npm test`, and `npm run build`. On restricted Windows, Vitest's default fork pool may require sandbox escalation; `npm test -- --pool=threads` is a diagnostic fallback.

Keep IREWAK tokens, Somar size rules, supplied talisman avatars, and logo intact. Every new UI string belongs in both languages in `src/i18n/strings.ts`. Do not commit `design/` or `.talismans/`. Do not push or deploy without the owner's instruction.

Claude's next task is emulator verification of `firestore.rules`, followed by deployment through the owner's established workflow. The UI audit uses local mock rooms; it does not prove Firebase authorization or real multiplayer behavior.
