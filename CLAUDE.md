# Swiggy Campus Mode prototype

Competition prototype (Swiggy Food for Thought 2.0; prototype is 30% of the score). The deliverable is a 2–3 minute screen recording of one demo story, plus a hosted link.

The full spec is `docs/build-guide.txt` (original: `docs/build-guide.pdf`). Section 3 is the demo story, 5 the rules and formulas, 9 the Swiggy MCP option, 10 the video script. If the team says something different, the team wins.

## Commands

- `npm run dev`: run locally
- `npm test`: lifecycle and economics tests
- `npm run build`: type-check and build
- `npm run build:pages`: the same build for GitHub Pages, under `/swiggycasecomp/`

Run test and build after changes, then click through the demo run in README.md.

## How it fits together

- `src/store/useStore.ts`: the only shared state. Every screen reads from it; all changes go through its actions. Saved to localStorage and synced between windows.
- Slot transitions (`lock`, `ready`, `arrive`, `close`) each run the previous step first, so orders never skip a status. Keep it that way.
- `src/store/clock.ts`: the demo clock is minutes since midnight. It moves only when a button is pressed, and only forward.
- `src/lib/economics.ts`: formulas. Inputs come from `src/data/config.json`, never hard-coded.
- `src/data/seed.json`: all names, prices and sample orders.
- If you change the shape of the stored state, bump `STORAGE_KEY`.

## Design

- Swiggy-inspired food-app look: Figtree throughout, white cards on light grey, photo on the right with ADD overlapping it. Use `flame` only behind large bold white text; use `brand` for orange text and small labels, for contrast.
- One palette, in `src/index.css`: orange, charcoal, white and greys. Green only means "good"; red only "below break-even". Don't add other accent colours.
- `DishArt.tsx` draws each plate from its Portion Facts, so piece counts match the size chosen. If the facts change, check the drawing.
- `src/data/photos.json`: dish photos, loaded from Wikimedia Commons. Most licences need attribution, so keep `/credits` in step. A dish without a photo, or offline, shows its drawing.
- Keep motion short; it is switched off for people who prefer reduced motion.

## Rules

- One order holds dishes from one restaurant, because each kitchen packs its own batch. Drop and platform fees are charged once per order.
- `lockedItemPrice` and `total` are set at payment and never recalculated.
- Never show a discount % on menu cards. The normal price appears only at checkout and in Operations.
- Never charge more for a small batch; Operations shows it red instead.
- Keep the "Simulated" tags, the illustrative-figures label and the footer.
- No Swiggy logo artwork. Restaurant names are invented unless imported through the MCP (`source: "swiggy-mcp"` shows a badge).
- If using Swiggy's MCP: read-only tools only. Never call cart, order or payment tools; they create real orders and charges.
- Git commits: no "Co-Authored-By: Claude" and no Claude session lines.

## Status

Done: steps 0–7 of the guide. Live at https://swiggy-campus-mode.vercel.app (Vercel project `swiggy-campus-mode`, deployed from the CLI; pushing to GitHub does not redeploy it). Also on GitHub Pages at https://trexiznub.github.io/swiggycasecomp/, which `.github/workflows/pages.yml` redeploys on every push to `main`.

To do:
- [ ] Optional step 8: real restaurants from Swiggy's Food MCP
- [ ] Optional step 9: Campus 5-Pack (S9) and pickup desk (S8)
- [ ] Step 10: record the video

Open questions for the team are in `docs/team-notes.md`.

`docs/` is git-ignored on purpose: it holds the team's guide and business-case notes, so it exists only on the team's own machines. Don't commit it.
