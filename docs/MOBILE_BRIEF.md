# mobile app brief (concepts 1, 2, 4)

feedback from the client: concepts 1, 2 and 4 are the favourites, tablet and desktop are good, but
**on phones they feel like a web page viewed on mobile. they must feel like an actual native app.**
rework the phone experience (< 768px) only. tablet and desktop must stay exactly as they are.

read `docs/CONCEPT_BRIEF.md` first: its hard rules still apply (write only inside your concept
folder; lowercase ui; every control works; no new dependencies; no dev server, browser, npm
install or commits; typecheck with `npx tsc -b 2>&1 | grep "concepts/cN"`).

## how to switch

in `src/concepts/cN/index.tsx`, branch on `useIsPhone()` from `src/components/app`: phones render a
dedicated phone app (put it in `src/concepts/cN/phone/`), everything else renders the existing
layout and pages untouched. the phone app must serve the same route contract (index, search,
cafe/:cafeId, cafe/:cafeId/review, saved, collections/:collectionId, people/:userId, me, *) so
the comparison switcher and deep links keep working. reuse your concept's existing components,
hooks, theme and logic where they fit a phone; write phone-specific screens where they don't.

## the native app kit: `src/components/app` (read index.tsx and app.css; do not modify)

- `AppShell` (theme it with the css variables listed at the top of app.css, pass `tabBar` and
  `statusBar` colour). sheets portal into it so they inherit your theme.
- `Screen` wraps every screen: push / pop / modal transitions + scroll restoration.
- `AppBar`: fixed top bar. `large` = ios large title that collapses into the bar on scroll; `back`
  = chevron with fallback route; `actions` with `BarButton`; `overMedia` = transparent over a
  full-bleed photo with frosted buttons, turning solid after scrolling; `below` = content under the
  large title (search field, segmented control).
- `TabBar` (+ optional raised `centre` element). `useHideTabBar()` for detail screens and composers.
- `ActionBar`: sticky bottom bar of primary actions on detail screens (hides the tab bar).
- `Sheet`: bottom sheet with drag-to-dismiss, focus trap, escape, `full` page-sheet mode, `footer`.
- `PullToRefresh`, `Segmented`, `ToastAnchor` (keeps toasts above the tab / action bar),
  `BottomSpacer`, css helpers `.app-shelf` (snapping horizontal shelf), `.app-pressable`.
- the comparison switcher is already a small tab on the left screen edge on phones; leave room.

## what "feels like an app" means here (all required)

1. **app chrome, not page chrome**: no web header, nav links, footer or "skip to" links on phones.
   a fixed top app bar per screen with a contextual title, and a bottom tab bar (4-5 destinations,
   icons + short labels, clear active state). detail screens hide the tab bar and show a back
   chevron (and usually an action bar).
2. **screen structure**: each route is a screen designed for one thumb: content in cards / lists
   / shelves sized for 375px, not desktop sections stacked. long desktop pages become a tight
   screen + drill-downs (sheets, segmented tabs, horizontal shelves) instead of endless scrolling.
3. **native patterns**: large titles on top-level tabs; segmented controls; horizontal snapping
   shelves; bottom sheets for filters, add-to-collection, sort, share, confirmations (no centred
   desktop modals); full-screen modal composer (slides up, top bar with cancel / post); pull to
   refresh on feeds (re-shuffle or re-fetch, with a toast); swipe-friendly photo galleries.
4. **touch, not hover**: 44px minimum targets, `:active` pressed states, no hover-only reveals,
   no tiny text links as primary actions. thumb-reachable primary actions (bottom of screen).
5. **respect the device**: safe areas (the kit handles bars), `100dvh`, inputs at >= 16px font so
   ios doesn't zoom, sensible `inputMode` / `enterKeyHint`, sticky search fields.
6. **keep the concept's identity**: same palette, typography and personality as your desktop
   version, translated into a phone app (think: what would this brand's ios app look like?).
7. **everything still works**: search + filters (url state), cafe detail with photos, hours, menu,
   reviews, save / unsave with undo, add to collection, collections crud, review create / edit /
   delete, profiles, follow / unfollow, empty states, loading skeletons, toasts.
