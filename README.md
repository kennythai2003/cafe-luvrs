# cafe luvrs · five frontend concepts

A cafe discovery and review community, prototyped five ways. One React app, five independently
routed concepts, one shared mock-data layer. No backend yet.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build
npm run preview    # serve the production build
```

| Route | What it is |
| --- | --- |
| `/` | design gallery: previews, rationale and deep links for all five concepts |
| `/concept/1` | cafe journal: editorial ink-and-paper diary, sumi-e paintings (anidoodle) |
| `/concept/2` | modern specialty: minimal, typography-led, beli-like lists |
| `/concept/3` | playful community: stickers, colour, bouncy interactions |
| `/concept/4` | visual discovery: image-first masonry and lightbox, broken-colour oil paintings (anidoodle) |
| `/concept/5` | social coffee club: dark, feed-first, friends as the algorithm |

Every concept supports the same routes (`search`, `cafe/:id`, `cafe/:id/review`, `saved`,
`collections/:id`, `people/:id`, `me`). The dark bar above each concept jumps to **the same page in
another concept**, which makes side-by-side comparison quick.

Demo state (saves, collections, reviews, follows) lives in `localStorage` and is shared by all
concepts. "reset demo data" on the gallery page restores the seed.

## Structure

```
src/
  types/        domain types (Cafe, Review, User, Collection, Filters...), API-shaped
  data/         fictional cafes, users, reviews, collections; verified Unsplash photos
  lib/          api.ts (mock endpoints with latency), search.ts, format.ts, storage.ts
  store/        AppStore (reducer + localStorage), headless Toasts
  hooks/        useCafeSearch/useCafe, selectors (feed, summaries, taste profile), forms
  components/   shared, style-agnostic pieces (Img, ConceptBar, ScrollToTop)
  art/          code-drawn illustrations: anidoodle's sumi-e and broken-colour kits (vendored,
                Apache-2.0) plus the coffee scenes and an <ArtCanvas> runtime
  concepts/     c1..c5: each a self-contained mini app with its own layout, pages and components
  pages/        Gallery, NotFound, ArtLab (dev-only page at /art-lab)
docs/CONCEPT_BRIEF.md   the shared contract every concept was built against
```

### Ready for the real API

`src/lib/api.ts` names each mock after the endpoint it becomes (`GET /api/cafes`, `GET /api/cafes/:id`,
...). Store actions document their future writes (`POST /api/cafes/:id/reviews`,
`PATCH /api/reviews/:id`, `POST /api/users/:id/follow`, ...). Swapping the mock bodies for `fetch`
calls against an Express + TypeScript server leaves the hooks and the concepts untouched.

## Notes

- All UI copy is lowercase by design (also enforced with a CSS safety net).
- Photo uploads, maps, link sharing and comments are simulated and labelled as demo features.
- The paintings draw themselves the first time they appear, then load from cache. With
  `prefers-reduced-motion` they appear finished.
