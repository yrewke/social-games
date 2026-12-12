# Nahn interface

Nahn (Arabic `نحنْ`) was named Social Games until December 2026. The layout below is the shipped interface; the new brand direction (sukun, circle of seated people, IREWAK stone/sunlight/cream) is still a concept and lives outside the repo in `design/nahn/`.

## Context and initial critique

Reviewed the 19-screen reference in `design/screens.html`, shared components, brand tokens, and engine/storage boundaries. The incumbent app used `max-w-md` at every width, so desktop retained a phone column. Uniform stacks obscured group relationships. Card backs were plain action-colored rectangles. Avatar choices competed with setup fields. Radio selection needed visible non-color signals; invitation copy failure and join failure needed useful feedback.

Primary review personas: first-time player, distracted phone player, keyboard user. Priority: clear next action, comfortable targets, centered content, and a desktop layout that uses available space.

## Direction contract

THESIS: A shared playing table. Players, question, and next action form a clear relationship.

OWN-WORLD: Existing IREWAK light/dark surfaces, Basalt structure, Sunlight card numbers and reveal surface, Teal selection. Somar Rounded through 20px; Sharp above 20px. Preserve all supplied identity assets.

STORY: Choose a mode, gather players, pick a card, talk, pass the turn. Optional account controls remain secondary.

FIRST VIEWPORT: Desktop landing pairs centered copy with a small physical deck. Setup groups identity and room choices in two columns. Play uses a turn rail beside a wide six-column card table or question. Mobile stacks the same relationships with four card columns. Waiting shows the player, ordered packs show the next card only.

FORM: seed: none (pinned). Owner specifies “Centre the text”, “dark slate stone, octagon motif, carved look”, desktop and mobile layouts, and IREWAK as authority. Code-led implementation; network-dependent launcher skipped as requested.

FINISH: Render desktop/mobile, both languages, game phases, online mock states, reduced motion; record findings and repair them; run check/test/build. Do not commit audit fixtures, design reference, or generated talismans.

## Implementation

- `src/styles/global.css`: product layout and responsive rules. `src/styles/irewak/` remains the palette, face, motion, geometry, and accessibility authority.
- Main frame: 1280px maximum, centered text, page-bottom credit/logo/About footer. Two-column landing, setup, lobby, and About layouts; single-column phone layouts.
- Game: turn rail, responsive card table, selected-card lift, numbered octagonal backs, two-faced CSS question flip, focus transfer to the question. Reduced motion directly shows the question and removes movement.
- State screens: generous full-page loading, waiting, request-sent, finished, missing-room, and error layouts; explicit retry actions.
- Controls: grouped radio rows, visible selection, radio focus rings, disclosed avatar choices, named timer, LTR-isolated vote fractions, selected player label, and visible input boundaries.
- Feedback: selectable invite URL, persistent copied status, copy failure, create/join busy states, approval status, and member/deck loading protection.
- All new copy lives in `src/i18n/strings.ts`. Static language choice carries into the app. Supplied avatars and logo are unchanged.

## Anti-generic-AI review

The layout serves a real conversation game: cards are interactive objects, not generic marketing containers. It uses the actual pack modes, players, room admission, and turn relationships. The talisman motif follows the owner's supplied assets and explicit direction. No invented metrics, institutional claims, stock artwork, new palette, glow, glass, or decorative gradients.

## Audit record

Rendered checks use cached Chromium through Playwright, a local Astro server, and temporary mock fixtures built from the production components. They do not prove Firebase authorization. Fixed RTL vote fraction reversal, mobile timer visibility, and retry links that would otherwise only revisit the same hash.

Technical audit: accessibility 3/4 (keyboard/focus, semantic feedback, motion, contrast roles checked; no screen-reader certification), performance 3/4 (no new dependencies; large client chunk advisory), theming 4/4 (existing light/dark tokens), responsive 3/4 (Chromium emulation, not physical-device testing), implementation integrity 4/4 (game-specific structure and supplied identity). Total: 17/20. No verified blocking UI defects remain. All 13 Arabic room states fit at 1440px and 390px; five English dark states fit both widths. A 320px turn with 200% root text size also fit. Local setup, pick, reveal, and next-turn flows passed at desktop/mobile. CSS normal/reduced-motion states were inspected. Semantic error text uses the darker Tailwind red on light surfaces and lighter red on dark surfaces.
