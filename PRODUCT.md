# Nahn

Arabic name `نحنْ` (with sukun on the final noon), Latin `Nahn`. Formerly Social Games. The site still runs at https://social-games.pages.dev.

A free bilingual question game. Arabic uses Modern Standard Arabic and RTL; English uses LTR.

Players either share one device or join a private Firebase room. Shuffled packs allow any unused card; ordered packs reveal questions in sequence. Rooms support invitations, late join requests, shared approval, and optional turn timers. The creator has no special powers.

## Brand

Name: `نحنْ` / Nahn. The sukun is the pausal (waqf) reading of `نحنُ`. Domain: `nahn.app` (not live yet).

Rejected names: `ألفة` / Ulfa, because a Saudi marriage app called "ألفة / Olfah" exists and the word suggests strangers only. Nahno, because UNICEF runs a "Nahno Volunteers" app. `nahnu.app` and `nahnu.com` are taken. `.gg` was rejected as the primary domain because it signals gaming and esports.

Positioning: question cards designed by psychology specialists that bring people closer, strangers and old friends alike. Make that claim only after specialists actually write or review the packs. Until then say "inspired by social-psychology research" (Aron's 36 questions, graded self-disclosure).

Brand idea: the sukun. The root س-ك-ن means stillness, listening, and people finding rest in each other. Draft tagline: "حيث نسكن إلى بعضنا".

Logo direction: a bird's-eye view of people sitting in a circle; the empty centre is the sukun. The figures must read as people (connected body, knees), in varied seated poses (some male floor poses, some female) with modest silhouettes. The final logo is redrawn as SVG with the wordmark in Somar. AI-generated images are drafts only.

Vocabulary (placeholders, not yet in the interface):

- `حلقة` / Circle: a persistent group of people who meet more than once.
- `جلسة` / Gathering: one play session.
- `سكون` / Hush: the moment a question is revealed.

The live interface still says "room" (`غرفة`), because today's rooms are single sessions, not persistent circles. Code identifiers, Firebase ids, Firestore paths, URLs and storage keys (`qgames.*`) keep their old names on purpose: renaming them would break live rooms and saved preferences.

## Users

Friends gathered around a phone or computer, and friends playing remotely. The player should see whose turn it is and one obvious next action. Desktop is a full playing surface, not a magnified phone.

## Brand commitments

IREWAK is authoritative. Preserve its existing tokens, supplied logo, talisman avatars, Somar size bands, language rhythm, focus rules, and reduced-motion behavior. Owner explicitly requests slate talisman card backs with octagons and accent-colored numbers. Footer credit: `Built by IREWAK.`

## Behavior boundaries

Preserve existing game and Firebase behavior except skip voting. Every member can add or remove their own vote. Strictly more than 75% of all members must vote before any member may advance by votes. Clear votes on every turn advance. Do not deploy rules from this task.
