# High-level design

The architecture of the app: layers and how they connect, who owns what, the main modules and
classes, what loads when, what lives in memory, how rendering stays cheap, and the cost of each
operation as data grows. The detailed design is in [LLD.md](LLD.md). Decisions, risks, security
tables and the roadmap are in [PROJECT.md](PROJECT.md).

Legend: ✅ built and checked, 🟡 designed, not built, ❓ an estimate or assumption to measure.

The shape in one paragraph: a static React app on GitHub Pages. All logic runs in the browser. The
only services are Firebase Auth and Firestore. Firestore's own offline cache is the store of record
on the device, for the months within 60 days of today. A small derived history (`patterns`) is cached in full, so
predictions work offline from everything the app has learned. The app reads and writes locally first and syncs
when it can.

## 1. Layer view and connections

![Layer view](diagrams/a1-layers.png)

Four layers plus a pure domain. A layer may call the one directly below it and may use Domain. It
may not call upward.

| From                      | To           | Through                                                                                                                                         | Never                                                  |
| ------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Presentation              | Application  | Data hooks and Zustand selectors                                                                                                                | Calls Firebase, holds server data in component state   |
| Application               | Data access  | Repositories for one-off reads and staged writes, SnapshotBridge for live reads                                                                 | Imports the Firebase SDK                               |
| Data access               | Platform     | The Firebase client module                                                                                                                      | Contains business rules                                |
| Application, Presentation | Domain       | Pure functions: cycle engine, local dates, shared-view builder, mood predictor, theme decider, access policy, theme resolve, locale negotiation | Domain never imports React, I/O, or any layer above it |
| Platform                  | Presentation | The service worker serves app files when offline                                                                                                |                                                        |

How it is enforced ✅: folders are layers (`constants`, `types`, `schemas`, `utils`, `services`,
`stores`, `hooks`, `components`, `features`, `app`), and four CI checks fail on import cycles, imports
that point up the stack, features importing each other, React or Node APIs in pure layers, and package
dependencies outside the allowed table. Details in [architecture.md](architecture.md).

## 2. Responsibility division

"Loaded" is when the code is fetched and run. "Lives" is how long its data stays in memory.

| Layer        | Module                        | Owns                                                                                                                                                                                                  | Must not                                                                           | Loaded                                                           | Lives                           | Status              |
| ------------ | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------- | ------------------- |
| Presentation | `app/` shell                  | Providers, TanStack Router (browser history, routes in one file), focus on route change, live regions, update prompt                                                                                  | Business logic                                                                     | Entry                                                            | Whole session                   | ✅ shell, 🟡 router |
|              | `features/*`                  | Screens and flows. Wires hooks to components                                                                                                                                                          | Talk to Firebase, import another feature                                           | Route chunk                                                      | While on screen                 | ✅ onboarding       |
|              | `@period/ui`                  | Our components, brand styles, fonts, motion                                                                                                                                                           | Know about data or Firebase                                                        | With the screen that uses it                                     | n/a                             | ✅ Surface          |
|              | `@period/components`          | Untitled UI primitives                                                                                                                                                                                | Depend on app packages                                                             | With the screen that uses it                                     | n/a                             | ✅ Button           |
| Application  | Data hooks                    | Subscriptions, derived models, mutations as hooks                                                                                                                                                     | Render markup                                                                      | Route chunk                                                      | Cache rules in section 6        | 🟡                  |
|              | Zustand stores                | Client state: session, clock, prefs, sync, UI                                                                                                                                                         | Copies of server data                                                              | Entry (session), then on use                                     | Session                         | ✅ age gate         |
|              | `WriteBatcher`                | Merge edits, flush one batch, decide which shared views to rewrite                                                                                                                                    | Hold edits longer than the flush window                                            | After sign-in                                                    | Session, queue empties on flush | 🟡                  |
|              | `PredictorService`            | Keeps the learned cycle history in step with what she logs, serialises its writes, memoises the forecast, stores her answers to missed-period questions                                               | Prediction maths (that is `core`)                                                  | After sign-in                                                    | Session. History under 15 KB    | ✅                  |
|              | `PresenceService`             | Heartbeat while visible, builds the one presence document from her logged mood, reads friends on demand, drops a friend who removed her                                                               | Prediction, any cycle data                                                         | After sign-in, only with friends                                 | Session                         | 🟡                  |
|              | App services                  | Theme applier (asks the theme decider, then applies it), clock, locale, read-aloud, calendar file                                                                                                     | Hold data, decide the theme themselves                                             | Theme and clock at entry. Read-aloud and calendar file on demand | Session                         | ✅ locale           |
| Data access  | Repositories                  | Convert documents to domain objects and back, validate, migrate                                                                                                                                       | Cache, hold state                                                                  | After sign-in                                                    | None                            | 🟡                  |
|              | `SnapshotBridge`              | Turn a Firestore listener into a query cache entry, count subscribers                                                                                                                                 | Own data                                                                           | After sign-in                                                    | While subscribed                | 🟡                  |
|              | Firebase client               | Two named apps: a persistent multi-tab cache for months within 60 days of today, a memory-only cache for older months. Auth                                                                           | Business rules                                                                     | Entry (Auth), data layer after the user is known                 | Session                         | 🟡                  |
|              | `@period/core`: computation   | Local dates, cache window, period detection, the prediction engine (missed-log handling, skewed ranges, ovulation and fertile-day probabilities), phase, profile rules, shared-view builder per scope | I/O, React, `Date` outside the clock                                               | Entry (dates), rest after sign-in                                | Pure, nothing retained          | ✅                  |
|              | `@period/core`: decision      | Mood predictor, theme decider (decides the theme from logged or predicted mood), access policy (scopes, tiers, dependencies)                                                                          | I/O, React, apply anything. They return decisions and the app services act on them | Route chunk, theme decider also at entry                         | None (pure)                     | 🟡                  |
|              | `@period/tokens`              | Theme generation, contrast checks, CSS output                                                                                                                                                         | Run in the browser except to resolve a custom theme                                | Build time, small runtime part on demand                         | None                            | ✅                  |
|              | `@period/i18n`                | Locale negotiation, catalogue activation                                                                                                                                                              | Format data                                                                        | Entry                                                            | Session                         | ✅                  |
|              | schemas, types, constants     | Shapes and fixed values                                                                                                                                                                               | Runtime logic                                                                      | With their consumers                                             | None                            | ✅ partly           |
| Platform     | Firebase SDK, IndexedDB       | Sync, queued writes, durable cache                                                                                                                                                                    |                                                                                    |                                                                  | Browser-managed                 | 🟡                  |
|              | Service worker, Cache Storage | Offline app files, update flow                                                                                                                                                                        | Cache Firebase traffic                                                             | Registered after first load                                      | Browser-managed                 | 🟡                  |

## 3. Modules and classes

The code is mostly **modules of functions**, because pure functions are easy to test and tree-shake.
Classes appear only where an object must keep state and release it: the write queue, the listener
registry and the sync monitor.

### Data and domain

![Data and domain modules](diagrams/a2-modules-data.png)

Contracts worth knowing:

| Class                   | Invariants                                                                                                                                                                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `WriteBatcher`          | One pending patch per month in a map. `queue` is O(1) and never touches the network. `flush` writes at most one batch, empties the map, and is safe to call twice. `dispose` flushes first. A shared view is rewritten only when its content hash changed    |
| `PredictorService`      | Writes go through one queue, so no change overwrites another. History in memory is updated before the save, so the screen never waits on the network. No write when the history did not change. `forecast` is memoised on day, history revision and profile. |
| `SnapshotBridge`        | One live Firestore listener per query key however many components use it, counted. The last unsubscribe closes the listener. Every snapshot is converted to plain objects before it enters the cache                                                         |
| `SyncMonitor`           | Reads snapshot metadata only. Writes one number and one timestamp to the sync store                                                                                                                                                                          |
| `ThemeDecider` (module) | Pure. Same inputs give the same output. First matching rule wins: discreet, override, off, logged, predicted, base. A log always beats a prediction. Low confidence never changes the theme                                                                  |
| `AccessPolicy` (module) | Pure. One catalogue of scopes, tiers and dependencies. Tested against the same case file as the security rules, so the interface and the rules cannot disagree                                                                                               |

### Presentation and state

![Presentation and state modules](diagrams/a3-modules-ui.png)

Reading it: screens depend on data hooks and a few stores. Services such as the theme applier hang
off the app shell and read stores, never the other way round. Read-aloud and the calendar-file builder
are loaded only when a screen asks for them.

## 4. Data flow

**Write** ✅ designed, 🟡 built. The app never waits for the network.

![Write path](diagrams/h3-offline-write.png)

**Read.** One small manifest document is the only live listener. Each stored document carries a counter,
and a document is fetched from the server only when its counter in the manifest differs from the cached
copy. Everything else is read from the local cache, which is free ([LLD, Reads](LLD.md#reads-check-a-revision-before-paying-for-a-read)).
Friends are read on demand, not by listener.

**Render after an edit.** This is the path that must stay cheap:

![Render path after an edit](diagrams/a4-render-update.png)

## 5. Lazy loading

![Lazy loading map](diagrams/a5-lazy-loading.png)

| Boundary                 | What is split                                                                          | Trigger                          | Prefetch                                                                                |
| ------------------------ | -------------------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------- |
| Entry                    | Shell, router core, English catalogue, CSS, age screen, Firebase app and Auth          | Page load                        | n/a                                                                                     |
| Firestore and data layer | Firestore SDK, repositories, batcher, query client, `core`                             | The user is known                | Started in parallel with the Today chunk, so there is no waterfall                      |
| Routes                   | One chunk per screen: setup, Today, calendar with log sheet, insights, share, settings | Navigation                       | Idle prefetch of the likely next screen (Calendar after Today, Insights after Calendar) |
| Heavy leaves             | Chart code, theme creator, calendar-file builder, read-aloud, export and delete flows  | First use                        | On hover or focus of the control that opens them                                        |
| Language                 | One catalogue per language                                                             | Choosing or detecting a language | Active language only                                                                    |
| Fonts                    | Subsets by unicode range                                                               | First glyph that needs them      | Two critical files preloaded                                                            |

Rules:

- Split by route first, then split heavy leaves inside a route. Do not split below about 10 kB, the
  request overhead is not worth it.
- Dynamic imports start as early as the data allows, in parallel, never one after another.
- Show a skeleton the size of the content in the Suspense fallback, so loading a chunk never shifts
  the layout.
- **Because the service worker precaches every chunk, laziness is about start-up work, not download.**
  After install, all chunks come from Cache Storage. Splitting reduces the JavaScript parsed and run at
  start and the memory used. It shortens the first visit's download only.
- An out-of-date tab can ask for a chunk file that a newer deploy replaced. A `vite:preloadError` handler
  asks the user to reload.

## 6. Memory

![Memory lifetimes](diagrams/a6-memory.png)

| What                                                                                | How many           | Estimated size                                                                                                                                   | Released when                                                                         |
| ----------------------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| Month documents with live listeners                                                 | 3                  | 11.5 KB typical, 70 KB worst (2,000 ASCII characters every day), 191 KB worst for 3-byte scripts. Measured on a synthetic month                  | Screen unmounts, listener closes                                                      |
| Cycle history and forecast (up to 36 starts, 3 forecast cycles, probability tables) | 1                  | under 15 KB                                                                                                                                      | Recomputed when day, history or profile changes                                       |
| Settings and stores                                                                 | 1 each             | under 10 KB total                                                                                                                                | Session end                                                                           |
| Grants, view documents, plans and supplies of the open share                        | 1 share on screen  | under 20 KB                                                                                                                                      | Share screen unmounts                                                                 |
| Older months read for insights                                                      | read one by one    | transient                                                                                                                                        | Reduced to a summary, raw month dropped, query cache clears 30 minutes after last use |
| Compiled catalogue                                                                  | 1 language         | tens of KB ❓                                                                                                                                    | Language change                                                                       |
| Firestore SDK cache, persistent                                                     | managed by the SDK | at most 5 month documents (about 60 KB typical, 0.34 MB worst with ASCII notes, 0.93 MB worst with 3-byte scripts) plus about 15 small documents | Cleared when a month falls out of the 60-day window and the app is online and idle    |

Design rules that keep the heap flat as history grows:

- Never hold all history as raw day entries. Anything that spans years (insights, export) streams month
  by month and keeps only a summary, so memory is O(months), not O(days).
- Convert each Firestore snapshot to plain objects and drop the snapshot, which holds references to the
  SDK's internals.
- Structural sharing in the query cache means an edit allocates only the changed day, not a new month.
- Listener count is at most 2: an owner's manifest, and a viewer's share document. Months, settings, grants, views, plans and supplies are fetched when a counter moves, so they are not listeners. Friends are polled while their strip is visible.
- Leaving a route drops its chart data. Signing out clears the query cache.
- ❓ These sizes are estimates. A Playwright test will take heap snapshots after a long session and
  fail on growth.

## 7. Rendering

![First load path](diagrams/a7-first-load.png)

The app is client-rendered. The goal is a fast first paint from local data, then no wasted renders.

**First load:** the HTML is under 1 kB. A tiny blocking script sets theme, mode and language, so the
first paint is already the right colour and language. CSS and the entry script load in parallel with
two preloaded fonts. The Josefin face carries `size-adjust`, so the fallback and final fonts take the
same space and the layout does not shift. The signed-in user and the first data come from IndexedDB, so
the network is not on the critical path, and on repeat visits the service worker serves the files.

**After that, the rules:**

| #   | Rule                                                                                                                                                               | Why                                                                                       |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| 1   | Subscribe to slices, not objects: `useDay(date)` uses a query `select`, Zustand uses selectors, `useShallow` for object results                                    | A change re-renders only whoever read that slice                                          |
| 2   | Keep query data structurally shared (TanStack Query's default) and convert snapshots to plain objects                                                              | Unchanged days keep their references, so memoised children skip rendering                 |
| 3   | Memoise leaf components that appear many times (`DayCell`, 42 per month) with primitive props                                                                      | One edit re-renders one cell                                                              |
| 4   | Derive in render when it is O(1). Use `useMemo` for O(days) work such as the cycle model                                                                           | No effects that copy state into more state                                                |
| 5   | Theme changes are CSS variables on the root element. The theme decision runs once a day and again after a mood log, and applying it re-renders nothing             | Switching theme, mode or the mood theme does not re-render React                          |
| 6   | Language change is the one global re-render, through one context                                                                                                   | Rare, and acceptable                                                                      |
| 7   | `startTransition` for tab switches and month changes, `useDeferredValue` for insight ranges, Suspense per route with a sized skeleton, an error boundary per route | Input stays responsive while the next screen renders                                      |
| 8   | Animate only `transform` and `opacity`. `will-change` only while an overlay enters or leaves                                                                       | Runs on the compositor, no layout work, no permanent GPU layers on a phone                |
| 9   | `content-visibility: auto` with a size hint on long off-screen sections (insight cards, the table view)                                                            | Skips layout and paint until they scroll near                                             |
| 10  | Native form controls for dates and checkboxes; a React Aria `Select` list for choices (the age screen)                                                             | No re-render per keystroke, free OS date pickers. The list looks the same on every device |
| 11  | Work over about 8 ms moves off the main thread or is cut into slices. Nothing in v1 needs it, see section 8                                                        | Keeps interaction delay low                                                               |
| 12  | No list virtualisation: the largest lists are 42 cells and about 120 chart points                                                                                  | Virtualisation would cost more than it saves                                              |
| 13  | No manual memoisation outside leaves until the profiler asks for it. The React Compiler is an option later ❓                                                      | Avoids stale-closure bugs and noise                                                       |

Verification (🟡 to build): a Storybook interaction test counts renders with the React profiler and
asserts that logging one day re-renders one `DayCell`; Lighthouse in CI for first-load budgets; the
heap test above.

## 8. Complexity

Symbols: **D** day entries in the device window (at most about 121, 60 days either side of today), **C** valid
cycles used (at most 6), **S** shares (at most 5), **K** fields changed in one edit, **Mt** months
touched by an edit (normally 1), **Y** years of history.

| Operation                     | Time                                                                                                     | Space                                                       | Notes                                                                                                                           |
| ----------------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Queue an edit                 | O(K)                                                                                                     | O(K)                                                        | Map lookup and object merge                                                                                                     |
| Flush                         | O(Mt + S) writes                                                                                         | O(K)                                                        | One batch. Shared views skipped when their hash is unchanged                                                                    |
| Snapshot to cache             | O(31) per month                                                                                          | O(31)                                                       | Conversion and structural sharing bounded by days in a month                                                                    |
| Detect period starts          | O(D)                                                                                                     | O(R), R ≤ 9                                                 | One ordered pass: months are sorted keys, days sorted within a month                                                            |
| Cycle lengths                 | O(R)                                                                                                     | O(R)                                                        |                                                                                                                                 |
| Predict next, one forecast    | O(P × cycles), P ≈ 170 possible lengths, 3 convolutions                                                  | O(P)                                                        | Measured about 0.14 ms in Node with 36 starts. A phone may be a few times slower, still about 1 ms                              |
| Phase for one date            | O(1)                                                                                                     | O(1)                                                        | Compare with the windows. Calendar grid: 42 of these                                                                            |
| Cycle model recompute         | O(D)                                                                                                     | O(R)                                                        | Memoised on the month references                                                                                                |
| Build shared views            | O(W) per granted scope, W ≤ 6 windows                                                                    | O(W)                                                        | Plus a hash of the same size. Only granted scopes are built, so O(G·W) for G granted scopes, written only when the hash changed |
| Mood profile and prediction   | O(L), L ≤ a few hundred logged moods in the last six cycles                                              | O(1) buckets                                                | Cached per day and per history version                                                                                          |
| Decide the theme              | O(1)                                                                                                     | O(1)                                                        | A fixed rule table. Runs once a day and after a mood log                                                                        |
| Access check in the interface | O(1) per scope                                                                                           |                                                             | Catalogue lookup                                                                                                                |
| Month grid render             | O(42)                                                                                                    | O(42)                                                       | An edit re-renders 1 cell                                                                                                       |
| Insights over Y years         | O(12·Y) months, O(days) in one pass                                                                      | O(12·Y) summaries                                           | About 120 months for 10 years, streamed                                                                                         |
| Chart                         | O(12·Y) points                                                                                           | O(12·Y)                                                     | Under 150 points, no virtualisation                                                                                             |
| Locale negotiation            | O(requested × supported)                                                                                 | O(1)                                                        | Tiny                                                                                                                            |
| Catalogue lookup              | O(1)                                                                                                     |                                                             | Compiled object                                                                                                                 |
| Theme apply                   | O(11)                                                                                                    | O(11)                                                       | Eleven variables. Contrast check is 10 pairs                                                                                    |
| Live listeners                | O(1), at most 2                                                                                          |                                                             |                                                                                                                                 |
| Cold start reads, warm cache  | 1 billed read (the manifest) plus one per changed document. 5 months, settings, patterns from the device |                                                             | Server reads only for changed documents                                                                                         |
| First sign-in on a new device | O(months visited)                                                                                        |                                                             | Later months download as screens reach them                                                                                     |
| Stored data                   | O(entries)                                                                                               | about 140 KB per year (measured, typical fully-logged year) | On the device only the 60-day window (at most 5 months), not the years                                                          |

**What breaks first as data grows:** nothing in the data layer. The first place to feel history is
the insights table view, which is paginated by year and uses `content-visibility`. Firestore limits are
far away: a month document stays near 100 KB with long notes against a 1 MiB cap.

**Cost to watch:** each document read through a rule that calls `get()` or `exists()` bills those lookups as reads, even when the rule rejects the request (confirmed in Firebase's docs). A viewer opening a shared screen costs roughly 25 to 40 billed reads without the revision check, and a viewer fetches a view only when its counter moved. ❓ Estimate. Measure it in the Firebase usage tab. Friends are the other cost: a heartbeat write every 2 minutes while visible, and one read per friend per refresh ([LLD, 10a](LLD.md#10a-friends-and-presence)).

**Benchmarks to add (🟡):** the cycle engine on ten years of synthetic days with a target under 5 ms ❓,
the render-count test, and the heap test.

## 9. Budgets and what is measured today

| Measure                                      | Today ✅                                                                                                                             | Budget ❓                                                         |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| App JavaScript, gzipped                      | 98 kB (315 kB raw), before Firebase                                                                                                  | at most 250 kB entry plus Firebase, re-measured after it is added |
| CSS, gzipped                                 | 12.5 kB (70 kB raw)                                                                                                                  | at most 20 kB                                                     |
| Fonts on first view, Latin                   | about 68 to 83 kB of 185 kB total, from build output. The build also emits 8 legacy `.woff` files (99 kB) that must not be precached | at most 100 kB                                                    |
| Largest paint on a throttled mid-range phone | not measured                                                                                                                         | at most 2.5 s                                                     |
| Layout shift                                 | not measured                                                                                                                         | at most 0.1                                                       |
| Interaction delay                            | not measured                                                                                                                         | at most 200 ms                                                    |
| Listeners open                               | 0                                                                                                                                    | at most 10                                                        |

## 10. Open items that change this design

- **Router.** TanStack Router with browser history (real paths under `/period/`) is decided. GitHub Pages has no rewrites, so the
  deploy job copies `index.html` to `404.html`. Routes are code-based in one file, because file-based routing needs file names the
  structure checker rejects. Not yet installed, and the 404 fallback is unchecked on GitHub ([LLD, Routing](LLD.md#routing)).
- **Cache window.** Two Firebase apps and a pruning step to keep 60 days is the design. Each part needs a test in a real
  browser, including `failed-precondition` when two tabs are open ([LLD](LLD.md#device-cache-window-60-days-either-side-of-today)).
- **Tools.** Vite 8 builds and Vitest 5 tests everything, including the Storybook component tests in Chrome. Both are in use ✅.
- **Firebase size.** Auth plus Firestore's persistent cache may be larger than the budget allows. The
  fix is the split above: Auth in entry, Firestore after the user is known.
- **React Compiler.** Not used. Adopt only if profiling shows manual memoisation costs more than it saves.
- **Anything marked ❓.** They become tests or measurements in the build, not assumptions.
