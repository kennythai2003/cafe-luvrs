# Design concepts

The app started as five frontend concepts, still at `/concepts`. The final design uses the structure of
concept 2 and the ink-and-paper look of concept 1. The shared brief is in [CONCEPT_BRIEF.md](CONCEPT_BRIEF.md).

| Route | What it is |
| --- | --- |
| `/` | the app |
| `/concepts` | design gallery: previews, rationale and deep links for all five concepts |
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

## Notes

- All UI copy is lowercase by design (also enforced with a CSS safety net).
- Photo uploads, maps, link sharing and comments are simulated and labelled as demo features.
- The paintings draw themselves the first time they appear, then load from cache. With
  `prefers-reduced-motion` they appear finished.
