# cafe luvrs: concept build brief

cafe luvrs is a cafe discovery and review community inspired by beli, but about *sharing a love of
coffee* rather than ranking cafes. this repo holds five frontend design concepts in one vite + react +
typescript + react router + tailwind v4 + lucide app. no backend: everything runs on local mock data.

## hard rules

1. **write only inside your concept folder** `src/concepts/cN/`. never edit shared files
   (`src/data`, `src/types`, `src/hooks`, `src/lib`, `src/store`, `src/art`, `src/components`,
   `src/index.css`, `src/App.tsx`, `index.html`). if you believe a shared change is needed, say so
   in your final report instead.
2. **all ui text is lowercase.** headings, buttons, labels, placeholders, aria-labels, toasts,
   empty states, everything. (a css safety net lowercases rendered text, but author it lowercase.)
3. **every control works.** no decorative buttons. if something is simulated (photo upload,
   sharing a link, directions), make the demo nature clear in the ui, e.g. "demo: copies a link".
4. **default export** from `src/concepts/cN/index.tsx`: a component that renders its own
   `<Routes>` (react router v7, relative paths) for the route contract below. it is mounted at
   `/concept/N/*` underneath a 36px neutral comparison bar (already provided, not yours).
5. typecheck your work: `npx tsc -b 2>&1 | grep "concepts/cN"` must print nothing. other concepts
   are being built in parallel, so ignore their errors. do **not** start a dev server or a browser,
   do not run npm install, do not commit.
6. no new dependencies. available: react 19, react-router-dom 7, lucide-react, tailwind v4.

## route contract (relative to `/concept/N`)

| path | page |
| --- | --- |
| `` (index) | home / discovery feed |
| `search` | search + filters (state lives in the url via `useSearchState`) |
| `cafe/:cafeId` | cafe detail: photos, description, address, hours, menu, reviews, save, add to collection |
| `cafe/:cafeId/review` | write a review, or edit yours if it exists (`useCafeReviews(id).mine`) |
| `saved` | wishlist (saved cafes) + your collections (create, rename, delete, open) |
| `collections/:collectionId` | one collection: its cafes, owner; if yours: edit, remove cafes |
| `people/:userId` | a profile: coffee identity, reviews, public collections, follow / unfollow |
| `me` | your own profile (`meId`), same building blocks, editable bits where sensible |
| `*` | a not-found state in your concept's voice |

links inside a concept must stay inside it: build hrefs relative to the concept root, e.g. a
`base = "/concept/N"` constant. the comparison bar keeps the same sub-path when switching
concepts, so use exactly these paths.

## the shared layer (read these files; do not modify them)

- `src/types/index.ts`: `Cafe`, `Review`, `User`, `Collection`, `Filters`, `ActivityItem`, ...
- `src/data/*`: 12 fictional cafes (ids like `c-fern`), 10 users (`u-me` is "you"), ~29 reviews,
  collections, `PHOTOS` (verified unsplash photos with alt text), `photoUrl()`.
- `src/lib/format.ts`: `openState(cafe)` ("open until 5pm"), `fmtHours`, `DAY_NAMES`, `priceLabel`,
  `money`, `timeAgo`, `fmtDate`, `plural`.
- `src/lib/search.ts`: `COFFEE_TYPES`, `ATMOSPHERES`, `PRICES`, `AMENITIES`, `suggest()`.
- `src/hooks/useCafes.ts`: `useCafeSearch(q, filters, city?)` and `useCafe(id)`, both with simulated
  latency and a `loading` flag: **show skeletons while loading** (`.skeleton` class in index.css is
  a shimmer; tint it with css vars `--sk-a` / `--sk-b`, or build your own).
- `src/hooks/useSelectors.ts`: `useCafeReviews`, `useUserReviews`, `useReview`, `useCafeSummary`
  (review count, optional avg rating, top drinks, vibes, friends who reviewed/saved, save count),
  `useSavedCafes`, `useCollections(ownerId?)`, `useCollection(id)`, `useCommunityCollections`,
  `useFeed({ includeMe, everyone })`, `useSocial(userId)`, `useSuggestedPeople`, `useTasteProfile`,
  plus `CAFES`, `USERS`, `getCafe`, `getUser`.
- `src/hooks/useForms.ts`: `useReviewForm(cafeId, existing)` (draft, set, togglePhoto, toggleVibe,
  errors, valid, dirty, submit, isEdit), `DEMO_PHOTO_LIBRARY` (reviewers attach photos from this
  demo library: uploads arrive with the backend, say so in the ui), `VIBE_SUGGESTIONS`,
  `REVIEW_LIMITS`, and `useSearchState()` (q, city, filters, activeCount, setQ, setCity, toggle,
  toggleOpenNow, clearFilters, clearAll) that syncs search state with the url.
- `src/store/AppStore.tsx`: `useStore()` -> `state`, `meId`, `isSaved`, `isFollowing`,
  `toggleSave` (returns the new saved state), `createCollection`, `updateCollection`,
  `deleteCollection`, `toggleInCollection`, `saveReview`, `deleteReview`, `toggleFollow`,
  `resetDemo`. state persists to localStorage and is shared by all five concepts.
- `src/store/Toasts.tsx`: `useToasts()` -> `toasts`, `toast(msg, { tone, action, ms })`, `dismiss`.
  headless: **render your own toaster** inside your concept, styled in your concept's language,
  with `role="status"` / `aria-live="polite"`. give saves an "undo" action where natural.
- `src/components/Img.tsx`: `<Img src={photo.url} w={600} h={400} alt className />`: lazy, cdn-sized,
  fades in. use it for every photo.
- `src/art` (concepts 1 and 4 only): `<ArtCanvas piece={...} animate label? className />` renders
  code-drawn paintings by anidoodle. sumi-e ink pieces: `sumiCup(paper)`, `sumiBeans(paper)`,
  `sumiSprig(paper)`, `sumiCafe(paper)`, `sumiMatcha(paper)` (functions; `paper` is the background
  hex, default `XUAN = "#f3ede0"`; call them once at module level, not per render). broken-colour oil
  pieces: `brokenTerrace` (3:2), `brokenLatte` (1:1), `brokenCherries` (9:11) (constants). `animate`
  paints the piece stroke by stroke when it scrolls into view (use it for one or two hero moments
  only; everything else static). oil pieces are heavy: use at most two per page.

## quality bar

- a polished consumer product, not a wireframe. coherent type scale, spacing, color, image treatment.
- genuinely different from the other concepts in **layout, navigation, information hierarchy,
  typography, visual identity and interaction patterns**, not just colours.
- responsive by design: mobile (375), tablet (768), desktop (1280+). rethink layouts per size
  (e.g. bottom tab bar on mobile vs sidebar or top nav on desktop); no horizontal page scroll.
- hover, focus-visible, selected, active/pressed and disabled states on every control.
  set `--ring` on your root element to recolor the global focus ring.
- semantic html (header/nav/main/section/article/button vs a), labelled inputs, alt text,
  aria-pressed on toggles, keyboard reachable menus/dialogs (escape closes, focus returns).
- empty states (no results, nothing saved, no reviews yet, empty collection) with a helpful next step.
- loading skeletons for search results and cafe detail.
- ratings are optional and never the headline: lead with photos, drinks, vibes, people.
- avoid generic ai-looking gradients, heavy glassmorphism and the same card repeated everywhere.
- keep files modular (e.g. `layout.tsx`, `pages/*.tsx`, `components/*.tsx`, `theme.ts`), typed,
  with brief comments where intent is not obvious. aim for a complete, working concept over breadth
  of extra features.
