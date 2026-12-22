# cafe luvrs

Find, save and write about coffee shops: list-first like Beli, kept like a journal. React + TypeScript on
the front, Express + PostgreSQL/PostGIS behind it, with real shops from open data.

The app is at `/` (`src/luvrs/`). It combines two of five earlier design concepts: the structure of
concept 2 and the ink-and-paper look of concept 1. All five are still at `/concepts`.

## Run it

Needs Node and Docker Desktop.

```bash
npm install && npm --prefix server install
cp server/.env.example server/.env     # then set BETTER_AUTH_SECRET
npm --prefix server run db:up          # postgres + postgis in docker
npm --prefix server run db:migrate
npm --prefix server run db:generate
npm --prefix server run import:cafes -- "San Francisco"   # also "Los Angeles", "New York"
npm run dev                            # web + api together
npm --prefix server test               # api tests, against the local database
```

Shop search and shop pages use real data from [Overture Maps](https://overturemaps.org) through the
Express API in `server/`. If the API is not running, search shows the fictional sample cafes instead.

**Accounts.** Signed out, you are in a demo that lives in this browser. Signed in (email and password, or
Google), saves, lists and reviews of real shops are kept in PostgreSQL, and reviews are public. For Google,
create an OAuth web client with the redirect URI `http://localhost:5174/api/auth/callback/google` and put
its id and secret in `server/.env`.

**Production images.** `docker compose --profile full up -d --build` runs nginx in front of two copies of
the API at http://localhost:8080. Every push runs the checks in `.github/workflows/ci.yml`. The AWS setup is
in [`infra/aws`](infra/aws/README.md).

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

## Structure

```
src/
  types/        domain types (Cafe, Review, User, Collection, Filters...), API-shaped
  data/         fictional cafes, users, reviews, collections; verified Unsplash photos
  lib/          api.ts (client for the Express API), search.ts, format.ts, storage.ts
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
