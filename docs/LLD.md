# Low-level design

Companion to [HLD.md](HLD.md) (architecture, lazy loading, memory, rendering, complexity) and
[PROJECT.md](PROJECT.md) (decisions, risks, roadmap). Legend: ✅ built and checked, 🟡 designed here
and not built, ❓ an assumption or a number I could not verify. Code samples are design sketches
unless marked built.

What changed in this revision:

- **Cycle and period length are per-person settings** (section 9). The prediction engine starts from
  your own ranges and learns from your history. Nothing assumes 28 days or 5 bleeding days.
- **Sharing is authorised scope by scope** (sections 3 to 5). Each thing a person can see has its own
  grant document and its own data document. Fertility is off unless the owner turns it on, for every
  role, parents included.
- **More collections** to make that enforceable: five settings documents, grants, per-scope views,
  audit.
- **A decision layer** (section 11): a mood predictor, a theme decider and an access policy, all pure.
- **Prediction rebuilt on research** (section 9, [PREDICTION.md](PREDICTION.md)) with a Predictor Service
  (section 9a), a 60-day device cache window and TanStack Router (section 6), and a profile with name,
  avatar and birthday (section 3).
- **Assumptions re-checked** (section 23). The main change: security rules cannot check how recently someone
  signed in, so a sign-in step-up could only ever be enforced in the app. Sharing fertile days no longer has one.

## 1. Repository and packages

![Package dependencies](diagrams/l1-packages.png)

| Package               | Holds                                                                                                                                                  | Public paths                                                           | Status               |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- | -------------------- |
| `apps/web`            | The PWA: shell, features, Vite config, `brand.json`                                                                                                    | none (an app)                                                          | ✅ shell, age screen |
| `apps/storybook`      | Storybook config and the Vitest browser run                                                                                                            | none                                                                   | ✅                   |
| `packages/components` | Untitled UI source, free components only. Edits in `UPSTREAM.md`                                                                                       | `base/*`, `application/*`, `utils/*`, `styles/*`                       | ✅ Button            |
| `packages/ui`         | Our components: Avatar, AvatarBuilder, MoodPicker, FriendStrip, IconButton, Icon, OptionGrid, SwatchPicker, Surface. Brand styles, fonts, motion rules | `components/*`, `styles/*`, `constants/*`                              | ✅                   |
| `packages/tokens`     | Theme JSON, colour scale generator, contrast checks, Vite plugin                                                                                       | `constants/*`, `types/*`, `schemas/*`, `utils/*`, `node/*`, `themes/*` | ✅                   |
| `packages/i18n`       | Lingui config, catalogues, locale negotiation, activation                                                                                              | `constants/*`, `types/*`, `utils/*`, `services/*`                      | ✅ English only      |
| `packages/core`       | Pure domain code: local dates, cycle engine, shared-view builder, mood predictor, theme decider, access policy                                         | `types/*`, `constants/*`, `utils/*`                                    | 🟡                   |
| `packages/avatars`    | Draws avatars as SVG data (a node tree), so React, a string export and tests share one drawing. A built chibi face from 10 traits, and animal presets  | `constants/*`, `types/*`, `utils/*`                                    | ✅                   |
| `packages/firebase`   | Valibot schemas for stored documents, converters, repositories                                                                                         | `schemas/*`, `services/*`                                              | 🟡                   |
| `packages/data`       | Predictor Service, TanStack Query client, hooks, Zustand stores, snapshot bridge, write batcher                                                        | `hooks/*`, `stores/*`, `services/*`                                    | 🟡                   |

Packages export folders through `exports` patterns (for example `@period/tokens/utils/*`). No
barrels, no re-exports. Allowed package-to-package dependencies are the table in
`tools/check-workspace-graph.mjs`. `core` and `tokens` depend on no other workspace package, which is
why the theme decider takes theme ids as plain strings and never imports `tokens`.

## 2. Layers and folder structure

![Layers](diagrams/l2-layers.png)

Every package keeps code under `src/<layer>/`. The layer table and what may import what are in
[architecture.md](architecture.md). The decision modules are ordinary `utils/` in `core`, in
subfolders so each stays small:

```
packages/core/src/
  constants/   scopes.ts, mood-categories.ts, cycle-limits.ts
  types/       cycle.ts, mood.ts, access.ts, theme.ts
  schemas/     (none, document schemas live in packages/firebase)
  utils/
    local-date/     parse, add days, days between, month key, today in a zone
    cycle/          detect-period-starts, estimate-cycle, estimate-period, predict-next, phase-on
    mood/           mood-category, build-mood-profile, predict-mood
    theme/          decide-theme
    access/         access-policy, grant-rules
    sharing/        build-view-payload, content-hash
```

**Gates (✅ built):** Oxlint cycle check including type imports; `pnpm check:structure`; dependency-
cruiser for cycles and the layer table; `pnpm check:graph` for package layering; `pnpm test:tools`.
Each was proved to fail by seeding violations.

## 3. Data model

![Data model](diagrams/l3-data-model.png)

### Collections

| Path                                 | One document per                                        | Written by                                                            | Read by                                |
| ------------------------------------ | ------------------------------------------------------- | --------------------------------------------------------------------- | -------------------------------------- |
| `users/{uid}/settings/appearance`    | user                                                    | owner                                                                 | owner                                  |
| `users/{uid}/settings/regional`      | user                                                    | owner                                                                 | owner                                  |
| `users/{uid}/settings/cycle`         | user                                                    | owner                                                                 | owner                                  |
| `users/{uid}/settings/privacy`       | user                                                    | owner                                                                 | owner                                  |
| `users/{uid}/settings/accessibility` | user                                                    | owner                                                                 | owner                                  |
| `users/{uid}/profile/main`           | user                                                    | owner                                                                 | owner                                  |
| `users/{uid}/patterns/{docId}`       | learned history (`cycle-history`, later `mood-profile`) | owner, via the Predictor Service                                      | owner                                  |
| `users/{uid}/meta/manifest`          | user                                                    | owner, in every write batch                                           | owner                                  |
| `friend-cards/{uid}`                 | user (name and avatar)                                  | owner                                                                 | owner and her friends                  |
| `friend-lists/{uid}`                 | user (who her friends are)                              | owner                                                                 | owner only                             |
| `friend-presence/{uid}`              | user                                                    | owner                                                                 | owner and her friends                  |
| `friendRequests/{fromUid_emailHash}` | friend request                                          | sender (create), recipient (answer)                                   | both                                   |
| `users/{uid}/months/{YYYY-MM}`       | calendar month                                          | owner                                                                 | owner                                  |
| `shares/{shareId}`                   | share (one person)                                      | owner (create, status, label), viewer (accept, leave, `lastViewedAt`) | owner, viewer                          |
| `shares/{shareId}/grants/{scope}`    | scope granted to this person                            | owner                                                                 | owner, active viewer                   |
| `shares/{shareId}/views/{scope}`     | scope's current data                                    | owner                                                                 | owner, active viewer with that grant   |
| `shares/{shareId}/views/identity`    | share (always present while active)                     | owner                                                                 | owner, active viewer (no grant needed) |
| `shares/{shareId}/audit/{eventId}`   | access event                                            | either member (create only)                                           | owner, active viewer                   |
| `invites/{token}`                    | invite                                                  | owner (create), viewer (mark used, once)                              | exact `get` only, never `list`         |

Why this many: Firestore rules cannot hide a field inside a document, only whole documents. So every
unit of sharing is its own document, and each read rule checks one small grant document. Settings are
split by concern so a change in one cannot clash with another and rules validate each shape.

Every document has a version field `v` (starting at 1). Repositories parse with Valibot on read and
migrate older versions, so a malformed or stale document fails at the boundary.

### Settings documents

| Document        | Fields                                                                                                                                                                                                                              |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `appearance`    | `themeId` (base palette), `mode` (light, dark, system), `adaptive` (`off`, `logged`, `logged+predicted`, default `logged+predicted`), `moodMap` (mood category to theme id), `customThemes[]` (seed and overrides only, at most 10) |
| `regional`      | `locale`, `tzMode` (device or fixed), `homeTz`, `tempUnit`, optional `weekStart` and `dateFormat` overrides                                                                                                                         |
| `cycle`         | the cycle profile, see section 9                                                                                                                                                                                                    |
| `privacy`       | `discreetMode`                                                                                                                                                                                                                      |
| `accessibility` | `textWeight` (regular or light), `motion` (system or reduce). Read-aloud voice, speed and pitch stay on the device, since voices differ per device                                                                                  |

Each document carries an `updatedAt` map per field, so two devices merge settings field by field.

### Profile and identity

`users/{uid}/profile/main`: `displayName` (1 to 40 characters), `avatar`, `birthday` (a civil date) and
`tracksCycle` (true or false).

- **Who sees what.** Only the owner reads `profile/main`. A viewer sees `views/identity`, which holds the
  trimmed name and the avatar and nothing else. It is built by an allow-list (`toPublicIdentity`), so a
  field added to the profile later never leaks by accident. Birthday and `tracksCycle` never appear in any
  view, plan, audit entry or calendar file.
- **Birthday** is stored in full (decision: owner only). It sets the age check (16 or older, the
  onboarding screen already asks month and year, so this adds the day), feeds the planned age prior in
  prediction, and allows a birthday greeting. It is one more piece of identity data next to the Google
  email, which is the reason it is owner-only and why [PROJECT.md](PROJECT.md) lists it.
- **`tracksCycle`** is a question at setup: "Do you track a menstrual cycle?" Someone who answers no skips
  cycle setup and gets a mood-only app: Today, People and Settings, no Calendar or Insights, no cycle
  settings, no cycle prediction. She or he can still log a mood each day, use friends, and be a partner or
  guardian viewer. It can be changed later in Settings. It is a **choice, never worked out from the avatar**:
  a person of any gender may or may not track a cycle, and the avatar is only a drawing.
- **Avatar** is one of two kinds:
  - **Built human** (`class: "human"`): a chibi face made from ten choices, so it needs no artwork per mood.
  - **Preset** (`class: "animal"` and a `character`): one fixed drawing per mood.
- **The built human face.** Ten traits, drawn as a chibi: a big head with large, low eyes and a tiny
  mouth, in flat colour with no shadows or gradients. The head is round on top, widest at the eyes, with a
  soft jaw and a wide, flat chin. Hair has flat oval highlights and an outline in a darker shade of its own
  colour. The traits are:
  hair style (23, shown in five length groups in the builder: very short, short, medium, long and tied up. Bald, buzz, crew cut; short, side part, quiff, pixie cut, short curls; bob, bob with fringe, long bob, shag, curly, afro puff; long, curtain fringe, braids, locs; ponytail, pigtails, buns, top knot, headscarf), hair colour (10),
  skin tone (10), gender look (3: female, male, non-binary), freckles (3), eye shape (8: round, large,
  almond, narrow, upturned, downturned, sleepy, monolid), eye colour (8), brows (4), facial hair (5) and facial hair colour (11: the same as the hair, or any hair
  colour). That is **291,456,000 combinations** (`countHumanCombinations`, tested). The headscarf takes the hair colour. Facial hair is drawn in the hair colour on the head by default (`match`)
  and can take a colour of its own. Brows are never dyed, so they use a natural brown when the hair is dyed.
  - **Built to suit many faces.** The ten skin tones run from porcelain through golden, olive and warm
    brown to deep brown, each with its own cheek colour. Eye shape, brows, eye colour and the twelve
    styles (straight, curly, afro puff, locs, braids, buns, headscarf and more) can be combined to resemble
    East Asian, South Asian, Black, White, Latino and Middle Eastern faces. Jaw, chin, nose and lip shapes
    are gone: a chibi has no nose and a tiny mouth, and drawing them was the part that looked unsettling.
  - **Moods are parts, not pictures.** An `Expression` (`packages/avatars/src/types/expression.ts`) is one eye
    kind, one brow kind, one mouth kind, a blush strength and a list of small marks (sweat, tears, anger
    mark, sparkles, hearts, sleep Zs, eye bags, drool). `TAG_EXPRESSION` has one expression for each of the ten
    emotion tags, and `CATEGORY_EXPRESSION` has one for each of the five mood categories, which is what the
    app draws today. A new mood, or a mood a person makes up later, is a new combination of the same parts and
    needs no new drawing code. Custom moods are not in the app yet.
  - **Eye shape always shows.** The shape sets the size and tilt of both eyes in every expression, so a
    monolid always reads as a monolid. Heavy lids (sleepy, monolid) cover a share of the eye.
  - **Geometry.** The head is drawn on a 120 by 120 sheet and held at 80% size inside the 100 by 100 frame, so
    tall hair, ears and braids are not cut off. Freckles are placed on a repeatable spiral under each eye and
    across the nose, so the same face always has the same freckles, and they stay clear of every eye shape.
  - **Previews.** The builder shows each option on a crop of the part it changes (`AvatarFocus`: eyes, brows,
    lower face, cheeks, head), with the hair taken off where it would hide the feature, so two options never
    look alike at thumbnail size. There is no border or ring around any avatar.
  - Gender only picks the starting hairstyle and brows in the builder (`defaultHumanTraits`) and every trait
    stays free to change. It changes no drawing by itself, and nothing else in the app reads it. The face is
    drawn in the app from the traits, in the mood of the day, and a "surprise me" button picks a random
    combination (`randomHumanTraits`), which never gives a feminine look facial hair. Each combination has a short code (for example
    `4.2.5.0.1.3.2.1.0.0`) used as a cache key.
  - **Saved faces from the earlier avatar design are not read.** Nothing had shipped, and a stored face
    that does not match the ten traits is treated as no profile, so that person sees onboarding again.
- **Avatar moods.** The drawing shown is today's logged mood. With none logged it is her **resting face**:
  calm for someone who tracks a cycle and happy for someone who does not (`restingMood`). She can pick any
  mood for the day, as anyone can. Prediction can choose the mood only when `adaptive` allows it.
  **Partners and guardians never see it**: they always get the calm drawing, because mood is not a scope.
  **Friends** (section 10a) see the avatar in the mood she **logged today** and chose to share, whether or not she is
  online, for a day after she last wrote it, and never a predicted one. With no fresh shared mood, everyone sees the
  calm drawing.

### The avatar library and the components

- **`@period/avatars` (no React).** `renderAvatar(avatar, mood)` returns a small tree of nodes (`svg`, `g`, `path`,
  `circle`, `ellipse`, `rect`), and `toSvgString` writes the same tree as text. The `ui` package draws the tree
  as React elements, so no HTML string is ever injected. All numbers are rounded to two decimals and a number
  that is not finite throws, so a bad value can never reach the page. The built face is layered: hair behind,
  ears, the head, facial hair, blush, eyes and lashes, freckles, mouth, hair in front, brows, and small marks.
  Every hair style, eye shape and expression part is a typed record or a closed list, so adding an option
  without drawing it does not compile.
- **Presets are original drawings made for this app**: six animals (fox, owl, cat, panda, otter, deer), each in
  five moods. They are not any existing character. Eyes follow the mood through eyelids and brows, so the faces
  stay readable at small sizes. Replacing them with commissioned art means replacing `animals.ts` in
  `utils/preset/`.
- **The components** are controlled and hold no state of their own, so a parent decides what "Done" means:
  `Avatar` (a face in a mood, with an optional online dot, named for screen readers only when given a label),
  `AvatarBuilder` (seven icon tabs, option grids drawn on the current face, a preview in any mood, a dice
  button), `MoodPicker`, `OptionGrid` and `SwatchPicker` (radio groups, so arrow keys work and a selected
  cell has a ring and a check, never colour alone), `IconButton` (44 pixels, its label is required),
  `Icon` (always hidden from screen readers) and `FriendStrip` (uses `viewFriend`, so offline friends are
  always calm with no dot and no mood).
- **Stories** sit beside each component and are the way to try them: a Playground with a control for every
  trait and mood, the builder with live state, a presence board with a slider for how long ago a friend was
  last seen, and a board showing what herself, a partner and a friend each see.

### Patterns

`users/{uid}/patterns/cycle-history` holds the learned history that prediction needs:
`{ v, starts: [{ date, periodDays|null }] (at most 36), notes: { "<later start date>": "real"|"skipped" } }`.
It is small, always cached, and written only by the Predictor Service ([section 9a](#9a-predictor-service)).
Raw day documents are cached for only 60 days either side of today ([section 6](#6-data-access-layer)),
and this document is why prediction still works offline with years of learned history.

### Month document

```
users/{uid}/months/2026-12
{ v: 1, updatedAt: Timestamp,
  days: { "08": {
    flow: "medium",                       // spotting | light | medium | heavy
    startOverride: "start",               // optional: "start" or "not-start", fixes a wrong guess
    symptoms: { cramps: true },           // a map, so devices merge per item
    mood: { score: 4, emotions: { calm: true }, energy: 3, stress: 2 },
    bbt: { value: 36.62, time: "07:05" }, // degrees C, local time
    note: "…",                            // up to 2000 characters
    tz: "Asia/Kolkata",                   // IANA zone where it was logged
    updatedAt: Timestamp } } }
```

Writes use `setDoc(ref, nested, { merge: true })`: two devices editing different fields merge, the same
field resolves last-writer-wins. Removing a value uses `deleteField()`. Arrays are avoided because they
replace as a whole.

### Sharing documents

- **Share**: `ownerUid`, `viewerUid` (null until accepted), `role` (partner or guardian), `status`
  (pending, active, paused, revoked, left), `inviteId`, `inviteeEmail`, `label` (the owner's nickname for this person),
  `lastViewedAt`.
- **Grant**: `scope`, `grantedAt`, `grantedBy`, `expiresAt` (null means until turned off). Grants written before the step-up was removed may also carry `stepUpAt`, which nothing reads.
  **A grant document exists only while the scope is granted.** Turning a scope off deletes the grant
  and its view, so a viewer cannot even see that something exists but is switched off.
- **View payloads**, one per scope, civil dates only:

| Scope              | Payload                                                                                                                                                           |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `period-window`    | `cycles[]` of `{ likely: {start, end}, possible: {start, end} }` for the next three cycles, `irregular`, `ownerTz`, `updatedAt`                                   |
| `phase`            | `{ date, phase, ownerTz }` where `phase` is `menstrual`, `premenstrual` or `between`. The labels are deliberately coarse so this scope can never reveal fertility |
| `fertility-window` | `windows[]` of `{ ovulation: {start, end}, fertile: {start, end} }`, `suppressed` (true when cycles are too variable to estimate), `ownerTz`, `updatedAt`         |
| `support-signal`   | `{ date, expiresAt }`, no detail                                                                                                                                  |

- **Audit entry**: `at`, `actor` (owner or viewer), `uid`, `type`, `scope`.
- **Invite**: random 128-bit token as the document id, `ownerUid`, `shareId`, `role`, `inviteeEmail` (lower-case, the Google account the owner typed), `scopes` (the scope
  ids on offer, so someone who has not accepted yet can review what they would see without being able to
  read any grant), `expiresAt`, `used`.

## 4. Authorization

### Principals and levels

| Level        | Who                                                      | Can reach                                                         | Enforced by                |
| ------------ | -------------------------------------------------------- | ----------------------------------------------------------------- | -------------------------- |
| 0, no access | Anyone else                                              | Nothing                                                           | Rules deny by default      |
| 1, invited   | Holds the link **and** is signed in as the invited email | The invite document by exact `get`, nothing else                  | Rules                      |
| 2, viewer    | An accepted viewer, while the share is active            | Only the scopes granted to them, their own share fields, audit    | Grant checks on every read |
| 3, owner     | The account holder                                       | All her documents, and managing shares and grants                 | Matching uid               |
| 4, operator  | Whoever owns the Firebase project                        | Everything stored, because the console and Admin SDK bypass rules | IAM, not the app           |

Level 4 is a real access level that this app cannot restrict. It is why the project's IAM should stay
minimal and why end-to-end encryption is the long-term answer ([PROJECT.md](PROJECT.md)).

There is also an **assurance** dimension. A normal signed-in session is enough for most actions.
**Recent sign-in** (within 5 minutes) is required for deleting the account, which is not built yet. It was
once required for sharing her fertile days too, and is not any more: turning on a scope is her own deliberate
choice, fertile days are never pre-ticked, and the security rules could never have enforced it, because Firebase
documents no sign-in time among the token claims that rules can read (verified, section 23).

### Roles, scopes and tiers

A **role** says what the relationship is and sets the pre-ticked scopes and the wording. A **scope** is
one thing a person may see. A **tier** says how carefully it is gated.

| Scope              | Tier      | What it shows                         | Needs           | Pre-ticked: partner      | Pre-ticked: guardian     |
| ------------------ | --------- | ------------------------------------- | --------------- | ------------------------ | ------------------------ |
| `support-signal`   | 1, low    | "Asked for support today"             | none            | yes                      | yes                      |
| `period-window`    | 2, medium | Likely and possible period days       | none            | yes                      | yes                      |
| `phase`            | 2, medium | Coarse phase today                    | `period-window` | no                       | no                       |
| `fertility-window` | 3, high   | Fertile window and ovulation estimate | `period-window` | **no, never pre-ticked** | **no, never pre-ticked** |

Nothing is granted until the owner confirms the list. "Pre-ticked" only means the box starts ticked.
Every role may be granted every scope, **including fertility**, because it is the owner's choice. The
protections for the sensitive scope are friction and visibility, not a ban:

- an explanation in plain words: what this shows, and that period dates also let someone estimate
  other days of the cycle
- a suggested end date (30, 90 days, or until she turns it off), shown to her again when it expires
- an audit entry, and the person's name and scopes always visible in her Share screen
- **Preview as**: she sees the exact documents the other person can read

Never shareable to partners and guardians, and no scope exists for them: flow detail, symptoms, mood (logged or predicted, but see friends in section 10a),
temperature, notes, day history, theme and mood theme, cycle profile, settings.

### Rules for grants

1. Only the share's owner creates or deletes grants. A viewer cannot request one.
2. A scope must be in the catalogue. `phase` and `fertility-window` require an existing
   `period-window` grant, and turning `period-window` off turns its dependants off in the same batch.
3. `expiresAt` set means reads stop at that time without any write. The owner's app deletes expired
   grants and views the next time it opens and tells her.
4. A viewer sees grant documents, so they know what they can see. They never see what is switched off.
5. Turning a scope off deletes `grants/{scope}` and `views/{scope}` together.
6. `views/identity` is not a scope. Any active viewer reads it without a grant. It holds only the trimmed name and
   the avatar (see [Profile and identity](#profile-and-identity)), and it is rewritten when either changes.

### Read authorization

![Read and grant authorization](diagrams/l10-authorization.png)

### Lifecycles

![Share lifecycle](diagrams/l11-share-lifecycle.png)

![Grant lifecycle](diagrams/l12-grant-lifecycle.png)

### Who can do what

| Collection        | Owner                            | Active viewer                                                                                           | Pending viewer, anyone else |
| ----------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------- |
| `users/{uid}/…`   | read, write, delete              | no                                                                                                      | no                          |
| `shares/{id}`     | read, write own fields, delete   | read, accept, leave, `lastViewedAt`                                                                     | no                          |
| `grants/{scope}`  | read, create, delete             | read                                                                                                    | no                          |
| `views/{scope}`   | read, write when granted, delete | read, if grant active, not expired, dependencies active (`identity`: always, while the share is active) | no                          |
| `audit`           | read, create, delete             | read, create                                                                                            | no                          |
| `invites/{token}` | create, read                     | one `get`, one update to mark used                                                                      | `get` only                  |

### Limits of this model, stated plainly

- **Operator access** (level 4) is outside the app.
- **Revoking while offline takes effect when the owner syncs.** The app shows "will apply when you are
  online". Until the write reaches the server the viewer still has access.
- **A viewer's device may still hold what it read earlier** until it next syncs and sees the deletion.
  Revocation cannot reach into someone's local cache.
- **Screenshots and conversation** are outside any system.
- **Pressure on the owner** cannot be solved by rules. The product's answer is friction, visibility
  and an owner-only flow. The earlier design capped parents at "never fertility". That is replaced,
  at your request, by the owner's explicit choice.

### One policy, two enforcers

`core/utils/access/access-policy.ts` holds the catalogue: scopes, tiers, dependencies and defaults. The interface uses it to decide what to show and ask. The
shared-view builder uses it to build only granted scopes. The security rules are separate code, so
both are tested against **one shared file of cases** (role, scope, existing grants, expected result)
so they cannot drift. The cases are in `core/constants/access-cases.ts` (19 read cases and 14 grant cases, each with a unique name). The rules are replayed against them by hand through [RULES-CHECKLIST.md](RULES-CHECKLIST.md) until a rules emulator is available.

## 5. Security rules design

**Written so far:** `firestore.rules` covers only the owner's own data (settings, profile, patterns, manifest, months), and ends in a deny-everything rule, so shares, invites and friends are refused until their rules are written. `tools/check-rules.mjs` is a static guard only (in `check:arch`). It cannot say the rules are right.

Design sketch, not final syntax. Every rule is checked by hand before any screen depends on it, using the
Firebase console's Rules Playground and the cases in [RULES-CHECKLIST.md](RULES-CHECKLIST.md). There is no
automated rules test (the Firestore emulator needs Java, which you decided not to use), so the checklist is
re-run after any change to the rules.

```
function signedIn()   { return request.auth != null; }
function isUser(uid)  { return signedIn() && request.auth.uid == uid; }
// No recentSignIn() here: auth_time is not among the token claims Firebase documents for rules.
// Tier 3 asks for no sign-in step-up. Only deleting the account will (section 4).
function emailMatches(e) { return request.auth.token.email_verified == true && request.auth.token.email.lower() == e; }

function sharePath(id) { return /databases/$(database)/documents/shares/$(id); }
function isOwner(id)   { return isUser(get(sharePath(id)).data.ownerUid); }
function isActiveViewer(id) {
  return isUser(get(sharePath(id)).data.viewerUid) && get(sharePath(id)).data.status == "active";
}
function grantPath(id, scope) { return /databases/$(database)/documents/shares/$(id)/grants/$(scope); }
function grantLive(id, scope) {
  return exists(grantPath(id, scope))
    && (get(grantPath(id, scope)).data.expiresAt == null
        || get(grantPath(id, scope)).data.expiresAt > request.time);
}
function dependenciesLive(id, scope) {
  return !(scope in ["phase", "fertility-window"]) || grantLive(id, "period-window");
}

match /users/{uid}/settings/{docId} {
  allow read: if isUser(uid);
  allow write: if isUser(uid) && docId in ["appearance","regional","cycle","privacy","accessibility"]
                  && validSettings(docId, request.resource.data);
}
match /users/{uid}/months/{month} {
  allow read, delete: if isUser(uid);
  allow create, update: if isUser(uid) && month.matches("^\\d{4}-(0[1-9]|1[0-2])$")
                           && validMonth(request.resource.data);
}
match /shares/{id} {
  allow read:   if signedIn() && (resource.data.ownerUid == request.auth.uid
                                  || resource.data.viewerUid == request.auth.uid);
  allow create: if isUser(request.resource.data.ownerUid) && request.resource.data.status == "pending"
                   && request.resource.data.viewerUid == null && validShare();
  allow update: if ownerMayChange() || viewerMayAcceptLeaveOrTouch();
  allow delete: if isUser(resource.data.ownerUid);

  match /grants/{scope} {
    allow read:   if isOwner(id) || isActiveViewer(id);
    allow create, update: if isOwner(id) && scope in SCOPES && validGrant()
                             && dependenciesExist(id, scope);
    allow delete: if isOwner(id);
  }
  match /views/{scope} {
    allow read:  if isOwner(id) || (isActiveViewer(id) && grantLive(id, scope) && dependenciesLive(id, scope));
    allow write: if isOwner(id) && grantLive(id, scope) && validView(scope, request.resource.data);
    allow delete: if isOwner(id);
  }
  match /audit/{e} {
    allow read: if isOwner(id) || isActiveViewer(id);
    allow create: if request.resource.data.uid == request.auth.uid && memberAfter(id);
    allow update: if false;
    allow delete: if isOwner(id);
  }
}
match /invites/{token} {
  // The link alone is not enough: the signed-in Google account must be the invited address.
  allow get:    if signedIn() && emailMatches(resource.data.inviteeEmail);
  allow list:   if false;
  allow create: if isUser(request.resource.data.ownerUid)
                && request.resource.data.inviteeEmail == request.resource.data.inviteeEmail.lower();
  allow update: if acceptingNow();
}
```

Details that matter:

- **Email binding.** `emailMatches(e)` is `request.auth.token.email_verified == true && request.auth.token.email.lower() == e`.
  A leaked link is useless to anyone signed in as someone else. No email is sent (there is no backend), so
  the app opens the device share sheet with the link. ❓ Not yet tested, including a Google account whose
  sign-in email differs from the address the owner typed (dots or a `+tag` in a Gmail address). The match is
  exact after lower-casing, and the screen says "use the exact address of the Google account". Only ordinary
  Google accounts are supported.
- **Accepting** is one batch: share `viewerUid` set to the caller and status `active`, invite `used`
  set true, and an audit entry. The rules use `getAfter()` to check that all happen together, the
  invite is unused and not expired, it matches the share, and `viewerUid` was empty.
- **Creating a share** is one batch: the share, its grants, an audit entry and the invite. It lands all
  together or not at all, so a viewer cannot act before the grants exist, and it costs one round trip
  instead of three. The grant, audit and invite rules read the share with `getAfter()`, so they see it in the
  same batch. ❓ Not yet run against real Firebase: the checklist row 16a covers it.
- **Lookup limits** (confirmed in Firebase's docs): 10 document lookups per single request and 20 per
  batched write, with each operation also capped at 10. Each rule above uses at most 3, and some
  lookups are cached. Lookups are **billed as reads even when the rule rejects**. A viewer opening a
  shared screen costs roughly 25 to 40 billed reads. ❓ Estimate. Measure with the usage tab in the Firebase console.
- **Recent sign-in cannot be enforced by rules** (verified against Firebase's reference: the documented
  token claims are `email`, `email_verified`, `name`, `sub` and `firebase.*`, with no sign-in time). A step-up
  would only be a real re-authentication in the app: it would protect against someone using an unlocked phone with
  the normal app, and would not stop a modified client. Sharing fertile days does not use one, because a deliberate
  tick, never pre-ticked, is enough friction for the owner's own choice. Deleting the account is where it will apply.
- Validation covers path formats, day keys, `tz` shape and length, number ranges, string lengths, share
  count (5), custom theme count (10), cycle profile ranges.
- Account deletion removes, in order: each owned share's `audit`, `grants`, `views`,
  the share, its invite; then months and settings; then the Auth user (needs a recent
  sign-in). A failure part-way leaves orphans that nobody but the owner could read anyway.

## 6. Data access layer

### Roles

| Piece          | Owns                                                                  | Does not own          |
| -------------- | --------------------------------------------------------------------- | --------------------- |
| Firestore SDK  | Durable device cache, queued writes, sync                             | UI state              |
| TanStack Query | In-memory reads, listener lifecycle, mutation status, derived results | Persistence           |
| Zustand        | Client state: session, clock, sync status, preferences, UI            | Copies of server data |

Query data is not persisted. A second copy would go stale against Firestore's own cache.

**Query client:** `networkMode: "offlineFirst"`, `staleTime` 5 min, `gcTime` 30 min, no retries, no
refetch on focus or reconnect. Mutations use `networkMode: "always"`, no retries.

### Device cache window (60 days either side of today)

![Cache window](diagrams/l14-cache-window.png)

Decision: raw day data is kept on the device only for **today − 60 days to today + 60 days**. That is
at most 5 month documents (about 0.6 MB at the 2,000-character note limit), which is all an offline
session needs. Everything else comes from the network, and what prediction needs from older months is
kept in the small `patterns` documents ([section 3](#3-data-model)).

| Data                                       | Device cache                  | Offline                                        |
| ------------------------------------------ | ----------------------------- | ---------------------------------------------- |
| Months inside the window                   | Persistent (IndexedDB)        | Read and edit                                  |
| Months outside the window                  | Memory only, dropped on close | Not available. The screen says so, never blank |
| `patterns`, settings, profile, shares etc. | Persistent, always            | Read and edit                                  |
| Predictions                                | Computed from `patterns`      | Full learned history, no raw months needed     |

How it is built ❓ (each point needs a real-browser check before I trust it):

- **Two Firebase apps.** The main one uses a persistent multi-tab cache and is used for everything
  inside the window. A second, named app uses `memoryLocalCache()` and is used to read or write months
  outside the window. Both share the signed-in user (`updateCurrentUser`).
- **Pruning.** Firestore cannot evict one document. The app records which months it has cached in local
  storage. When an out-of-window month is found there (after midnight, or after the window moved),
  the cache is cleared with `terminate()` and `clearIndexedDbPersistence()` and rebuilt from the five
  current months. This runs **only when** the app is online, `waitForPendingWrites()` has finished, and
  this is the only open tab (otherwise Firestore returns `failed-precondition` and the clear is retried
  later). It never runs while edits are waiting to sync.
  Firebase's reference says `clearIndexedDbPersistence()` must run after `terminate()`, **deletes pending
  writes along with cached documents**, and is "primarily intended" for tests. Using it to prune is
  off-label, which is why the pending-writes wait is a hard rule and the tab check matters ❓.
- **Persistence and sensitive data.** Firebase's docs say the web cache is not cleared between sessions, advise
  asking whether the device is trusted before enabling persistence, and for apps sensitive to cached data
  being disclosed they "strongly recommend not enabling persistence at all". Offline-first is the product
  decision, so persistence stays. **Recommendation, not decided:** ask "Is this your own device?" at first
  sign-in and keep the memory cache only on "No". Clearing the cache on sign-out removes the database but is
  **not a secure erase**.
- **Editing a day older than 60 days** is online-only and goes through the memory app. The interface says
  so before she edits. After the edit, the Predictor Service's `rebuild` refreshes `patterns`.
- **Boundary rule for patterns.** Period starts older than the window come from the stored `patterns`.
  Starts inside the window are recomputed from the cached days (`mergeStarts`), so corrections take
  effect and old history survives.

### Routing

**TanStack Router** (`@tanstack/react-router`, version 1.171 when checked, peer range includes React 19),
with **browser history**: real paths such as `/period/calendar`, no `#`.

- **Base path.** The app lives at `https://jewel998.github.io/period/`, so the router gets
  `basepath` set from `import.meta.env.BASE_URL` without its trailing slash (`/period` today, none once it has its own domain). Routes are written
  without the prefix: `/`, `/calendar`, `/insights`, `/people`, `/settings`.
- **Deep links on GitHub Pages.** Pages has no rewrite rules, but it serves a `404.html` for any path it does
  not have. The deploy job copies `index.html` to `404.html` ✅ (written in `deploy.yml`), so opening or
  refreshing `/period/calendar` loads the app and the router takes over. The page is served with HTTP status
  404, which only matters for search engines. Once the service worker is installed, it answers navigation
  requests with `index.html` itself, so offline reloads do not depend on this. ❓ Not yet run on GitHub.
- **Invite links keep their secret in the fragment.** `https://jewel998.github.io/period/join#<token>`. A
  path would be sent to GitHub's servers and could leak in a `Referer` header. A fragment never leaves the
  browser. The app reads it, then removes it with `history.replaceState`.
- **Code-based routes, not file-based.** The file-based convention needs files named `__root.tsx`,
  `$param.tsx` and `index.tsx`, which the structure checker rejects (kebab-case, no `index`). All routes
  are declared in one file, `app/routes.ts`, and each screen is a lazy chunk with
  `lazyRouteComponent`, so it loads when first visited.
- **Router context** carries the TanStack Query client. A route `loader` calls `ensureQueryData`, so a
  screen is never rendered from an empty cache, and `defaultPreload: 'intent'` loads the next screen
  when a tab is pressed or focused.
- **Search parameters** (the selected date, an open sheet) are validated with a Valibot schema through
  `validateSearch` (Standard Schema, no adapter, needs Valibot 1.x, which the repo uses).
- **Ours, not the router's:** moving focus to the new screen's heading on navigation, announcing the
  change to a screen reader, and setting `document.title` per route. The router does not do these.
- **Bottom tabs** are routes. A sheet (log a day) is search state, so back closes it.
- ❓ Not yet installed or tried in this repo. Peer ranges, browser history, `basepath` and Valibot support are
  taken from the library's documentation.

### Build and test tools

**Vite** (8.x) builds the app and the Storybook bundle, and is where the Lingui, theme and brand plugins
run. **Vitest** (5.x) runs unit tests in every package and the Storybook component tests in a real
Chrome (the Storybook Vitest addon with its browser mode). One runner everywhere, so a test written for
a pure function in `core` and a story interaction test use the same API.

### Reads: check a revision before paying for a read

![Revision check](diagrams/l16-revisions.png)

A billed read is the cost to watch (free tier: 50,000 a day). The Firestore cache already holds almost
everything, so the app asks one cheap question first: **has anything changed?** Each stored document carries
a counter `rev`, and one small manifest holds the same counters.

- **Owner manifest:** `users/{uid}/meta/manifest` is `{ rev: { "2026-12": 17, settings: 3, profile: 1,
  patterns: 5, shares: 2 } }`.
- **Writing:** every write batch sets the document's `rev: increment(1)` and the manifest's matching counter
  `increment(1)` in the same batch. Counters, not timestamps: `increment` merges across devices, and an
  offline `serverTimestamp()` is only an estimate. Field names such as `2026-12` are addressed with a
  `FieldPath` object, not a dotted string.
- **Reading:** the app holds **one** listener, on the manifest. For each key it needs, it compares the
  cached document's `rev` with the manifest's. Equal means the cache is current and the app reads
  `getDocFromCache`, which is free. Different means another device changed it, and the app fetches
  `getDocFromServer` once. (`needsFetch` and `staleKeys` in `core`, tested.)
- **Offline:** an offline edit raises the cached document's `rev` and the cached manifest's counter together,
  so they stay equal. If another device also changed it, the server's counter is higher, the two differ when
  it syncs, and the document is fetched once.
- **Shared views:** a viewer reads the share document and the views she has been given when she opens the screen,
  and not again for a few minutes. The rules let a viewer change only `lastViewedAt` on the share document.
- **Friends** use no counters. They are read on demand (section 10a).

| Screen                 | Live listener      | Fetched when its counter differs                         | Always read        |
| ---------------------- | ------------------ | -------------------------------------------------------- | ------------------ |
| Owner, any screen      | the manifest       | settings, profile, patterns, visible months, shares list | `audit` on demand  |
| Share screen (owner)   | the manifest       | grants of the open share                                 | `audit`, newest 50 |
| Shared screen (viewer) | the share document | up to 4 `views/{scope}` (only granted scopes)            | none               |

**Effect:** a cold start with nothing changed is 1 billed read (the manifest), where the earlier design
needed about 10. At most 2 listeners are open at once, so the "listener offline for over 30 minutes is billed
as a new query" rule (verified) touches one small document. **Cost:** each flush writes one extra field in
the manifest, and each changed shared view writes one in the share document. ❓ Typical day: about 10 flushes,
so about 20 writes against 20,000 free. A viewer's rule lookups (billed) happen only when a view is fetched.

Older months, outside the 60-day window, are fetched through the memory app and checked against the manifest
the same way.

Query keys: `["settings", uid]`, `["month", uid, "2026-12"]`, `["shares", uid]`,
`["grants", shareId]`, `["view", shareId, scope]`.
Everything is keyed by `uid` and cleared on sign-out. The snapshot bridge turns the manifest listener into
query cache updates and closes it on sign-out.

### Writes and the batcher

```ts
queue(day: LocalDate, patch: DayPatch): void
flush(): Promise<void>
```

- Flushes after about 400 ms of quiet, when a sheet closes, and when the page is hidden.
- One flush is one `writeBatch`: the month documents touched, plus a `views/{scope}` document for each
  active share and each granted scope **only if that scope's content hash changed**. Typical day: one
  month document, and `phase` once a day per share if granted.
- The mutation resolves when the local write is accepted and never awaits the server. Rejections arrive
  later, revert the local change, and go to the sync store.
- Transactions are not used (they fail offline). Accepting an invite and creating a share are the
  online-only actions and the interface says so.
- Housekeeping on open: delete expired grants and their views, then add an audit entry.

### Sign-in, session, sync status

Google sign-in with a popup, persisted in IndexedDB. A returning user opens offline straight into the
app; a new user offline sees "connect to sign in". Sign-out stops listeners, clears the query cache and
offers to clear the local Firestore cache (a delete, not a secure erase). A sync store holds the pending count, last synced time and
errors, fed by snapshot metadata and `onSnapshotsInSync`.

## 7. Client state

| Store      | Holds                                                                      | Persisted                                       | Status |
| ---------- | -------------------------------------------------------------------------- | ----------------------------------------------- | ------ |
| `age-gate` | outcome of the age screen only                                             | local storage                                   | ✅     |
| `session`  | auth status and uid                                                        | no                                              | ✅     |
| `clock`    | today's civil date and zone, updated at midnight, on focus, on zone change | no                                              | ✅     |
| `prefs`    | mode, base theme, adaptive, locale, units, text weight                     | local storage, synced to the settings documents | ✅     |
| `sync`     | pending count, last synced, errors                                         | no                                              | ✅     |
| `ui`       | open sheet, selected date, install prompt, "not today" theme override      | no                                              | ✅     |

Selectors only. No server data copied in. Persisted preference keys match what `theme-boot.js` reads.
The cycle profile, share list, grants and views are query data, not stores.

## 8. Time model

- A **calendar day** is a string `YYYY-MM-DD` with no zone, handled with `@internationalized/date`,
  never `new Date()` arithmetic. (`new Date("2026-03-14")` is UTC midnight and shifts a day west of
  UTC. Adding 86,400,000 ms breaks across daylight saving.)
- An **instant** is a Firestore `Timestamp`, used only for audit and expiry fields. `serverTimestamp()`
  is an estimate while offline, so it is never used for ordering or dates.
- A **zone** is always an IANA id such as `Asia/Kolkata`, never an offset.
- "Today" follows the device's zone by default, or a fixed home zone. On resume the app compares the
  zone with the last one used and shows a quiet notice if it changed.
- Shared views hold civil dates plus the owner's zone.
- **Viewers and guardians may live in any zone, and need not share the owner's.** Every view payload
  carries the owner's zone and civil dates, never instants. The viewer's screen shows "today" for
  the owner (`ownerTz`) and labels it when that differs from the viewer's own date ("Today for her,
  tomorrow for you"). `phase` and `support-signal` are computed on the owner's device in the owner's
  zone, so a viewer's clock never changes what they see. Expiry and audit fields are instants and
  are displayed in the reader's zone. Calendar files made by a viewer use date-only events, so they land on the
  right civil day in any calendar. The test matrix pairs an owner and a viewer from different zones
  (for example Auckland with Los Angeles, which are on different dates for half of every day, and
  Kiritimati with Pago Pago, 25 hours apart).
- Calendar files use date-only events for predictions and floating local time for daily reminders.
- Guard 🟡 (not built): a CI check should fail on `new Date(` or `Date.now` in `core`, `ui` and `data`. Today the
  only uses are in `core/utils/date/local-date.ts` (the clock and the civil-date conversion, which must use
  `Date.UTC`) and in the age screen's hook. The checker needs those two exceptions.
- Tests run under many `TZ` values: UTC, Kiritimati (+14), Pago Pago (−11), Kolkata, Kathmandu,
  São Paulo, Lord Howe (30-minute daylight saving), London, Apia (skipped a day in 2011).

## 9. Cycle model and prediction

![Prediction](diagrams/l7-prediction.png)

Everyone's cycle is different, and the app has to work for a 3-day period and a 7-day period, a
21-day cycle and a 45-day cycle, and for cycles that vary a lot from one month to the next. So no
length is built in. The person describes her own ranges, and the engine blends them with what her
history shows.

**The method, the research behind it and the evidence are in [PREDICTION.md](PREDICTION.md).** This
section is the interface and the data.

### The cycle profile

Stored in `settings/cycle`, edited at setup and any time later in Settings, changed values re-run the
prediction at once (nothing derived is stored):

| Field                                 | Meaning                                                                           | Allowed                                          | Default if unknown               |
| ------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------ | -------------------------------- |
| `cycle.shortest`, `usual`, `longest`  | Days between period starts, in your own experience                                | 15 to 120, shortest ≤ usual ≤ longest            | 24, 28, 38 (FIGO range, Bull)    |
| `period.shortest`, `usual`, `longest` | Bleeding days                                                                     | 1 to 14, same ordering                           | 3, 5, 8 (FIGO, ACOG)             |
| `regularity`                          | How much your cycle varies                                                        | `regular`, `varies`, `very-irregular`, `unknown` | `unknown`                        |
| `lutealDays`                          | Days from ovulation to the next period                                            | 10 to 18, or unset                               | unset, meaning 12 (Bull, not 14) |
| `bleedGapTolerance`                   | Days without bleeding that still belong to the same period                        | 0 to 4                                           | 2                                |
| `mode`                                | `normal`, `pregnant`, `hormonal-contraception`, `perimenopause`                   |                                                  | `normal`                         |
| `learning`                            | `auto` blends history with the profile, `profile-only` uses only what you entered |                                                  | `auto`                           |

The setup screen asks for the three cycle numbers and the three period numbers with steppers, and has
"it varies a lot" and "I don't know" choices that set `regularity`.

### Modules and API

```ts
detectPeriodStarts(days, profile, today): StartRecord[]    // { date, periodDays | null }
classifyIntervals(starts, notes, profile): Interval[]       // each used or flagged, with a reason
estimateCycle(intervals, profile): CycleEstimate            // centre, spread, tier
estimatePeriod(starts, profile): Estimate
predictNext({ starts, notes, profile, today }): Forecast    // the whole answer, pure
phaseOn(date, starts, forecast): Phase                      // and coarsePhaseOn for sharing
mergeStarts(stored, derived, windowStart): StartRecord[]    // history older than the cache window survives
```

`Forecast` holds: `lastStart` (the last **logged** period), `anchor` (what forecasts count from: the last
logged start, or an assumed one) and `assumed` (periods that were due and never logged, with their
bleeding days), `status` (`ok`, `late`, `maybe-missed`, `paused`, `no-data`), `cycleDay`, cycle
centre, spread and `tier`, expected period length and range, up to 3 `nextStarts` (median, likely and
possible range), `ovulations` and `fertile.days` (each with a probability and a `likely` or `possible`
level, or `fertile.suppressed` with the reason), `late`, `confidence`, `prompts` (questions for her) and
`reasons` (codes the UI turns into translated sentences, shown under "Why this?"). All constants are
in `constants/cycle-limits.ts`.

### How very different people behave

| Person                 | Profile                          | What the engine does                                                    |
| ---------------------- | -------------------------------- | ----------------------------------------------------------------------- |
| Regular                | 28 (26 to 30), period 5 (4 to 6) | Narrow ranges after a few cycles, high confidence, fertile window shown |
| Short periods          | period 3 (2 to 4)                | Expected length 3, range follows her history                            |
| Long periods           | period 7 (5 to 10)               | Expected length 7                                                       |
| Short cycles           | 21 (19 to 23)                    | Ovulation about day 9. Kept after the period                            |
| Long cycles            | 45 (38 to 52)                    | Centre follows her history, not 28                                      |
| Varies a lot           | 24 to 45                         | Wide ranges. Fertile window shown less often                            |
| Very irregular         | gaps of 30 to 90 days            | Start ranges only, no fertile window, missed-log questions              |
| Forgets to log         | any                              | Odd intervals left out and asked about, never guessed                   |
| First years of cycling | `unknown`, few cycles            | Leans on defaults with low confidence, learns as data arrives           |

### Tests

Unit tests with hand-checked answers for each row above, every mode, gap tolerance, overrides, late and
possibly-missed cycles, the cache-window merge, and probabilities staying valid. A seeded **backtest**
against simulated people (`pnpm --filter @period/core backtest`) measures error, range coverage and the
fertile window against simple baselines. The test run asserts the properties that matter (coverage near
the stated rates for a typical person, far better than a plain mean with missed logs, regular people get
windows that contain ovulation, irregular people mostly do not). Results and limits:
[PREDICTION.md section 7](PREDICTION.md).

## 9a. Predictor Service

The Predictor Service is in the application layer (`packages/data/src/services/predictor-service.ts`).
It holds no maths, which stays in `core`. It keeps what the engine learns in step with what she logs,
and it handles the situations that change the answer.

![Predictor flow](diagrams/l13-predictor.png)

```ts
createPredictorService({ patterns: PatternsPort, clock: ClockPort }): PredictorService

load(): Promise<void>                                 // stored history, from the cache when offline
observe(days, profile): Promise<void>                 // fold the cached window into the history
rebuild(days, profile): Promise<void>                 // online only: every month read, history replaced
answer(at, "real" | "skipped" | null): Promise<void>  // her reply to a missed-period question
forecast(profile): Forecast                           // sync, memoised by day, history revision and profile
subscribe(listener): () => void                       // for the `useForecast()` hook
```

- **Ports.** `PatternsPort` loads and saves one document, `users/{uid}/patterns/cycle-history`
  (`{ version, starts[], notes{} }`, at most 36 starts). `ClockPort` gives today's civil date in her
  zone. The Firebase package implements the first and the clock store the second.
- **Writes are serialised.** A queue runs one change at a time, so two quick edits never overwrite each
  other. The in-memory history is updated first, then saved, so a screen never waits on the network.
  A failed save leaves the history in memory and the next change retries (the history can always be
  rebuilt).
- **No write when nothing changed.** The new pattern is compared with the old one first.
- **Where it runs.** `observe` runs after each flush of edits and after a snapshot arrives from another
  device. `rebuild` is offered in Settings when she has edited old days or changed `bleedGapTolerance`.
- **Handled cases.**

| Situation                                | What happens                                                                                                                                                                                     |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Nothing logged yet                       | `no-data`. Ranges from the profile appear once the first period is logged                                                                                                                        |
| Missed log, odd interval                 | Left out, prompt shown, her answer stored and applied from then on                                                                                                                               |
| A period was due and not logged          | The engine assumes it started on its median date, forecasts from there, and asks her. Statistics use logged periods only. Shown on the calendar as assumed. Nothing is stored until she confirms |
| Late period (she said it has not come)   | `late` with a day count, fertile window hidden, never implies pregnancy                                                                                                                          |
| Away for two assumed periods             | `maybe-missed`: "Have you had a period you didn't log?" The engine stops assuming                                                                                                                |
| She corrects a day                       | The start is recomputed from the cached window and the history updates                                                                                                                           |
| Edit older than 60 days                  | Online only. Then `rebuild` refreshes the stored history                                                                                                                                         |
| Profile changed (mode, ranges, learning) | Forecast recomputed at once (profile is part of the memo key)                                                                                                                                    |
| Midnight, or her zone changes            | Today changes, so the memo key changes and the forecast moves                                                                                                                                    |
| Two devices                              | Each folds in its own cached window. Starts are merged by date, so they converge on the same list                                                                                                |
| Signed out                               | The service is dropped and the history cleared with the query cache                                                                                                                              |

- **Consumers.** The `useForecast()` hook reads `forecast(profile)` and re-renders on `subscribe`. The
  shared-view builder, the mood predictor, the theme decider and the calendar-file builder all take a
  `Forecast`, so none of them recomputes it.
- **Not in the service.** Mood prediction and the theme decision stay pure functions in `core`
  (section 11). The service only supplies the forecast and phase they need.

## 10. Sharing flows

![Invite flow](diagrams/l4-invite.png)

- **Building views.** `build-view-payload` takes one scope, the prediction and the owner's zone. It
  returns a payload and a content hash. The batcher asks only for scopes that are granted, using the
  access policy.
- **Preview as.** The Share screen shows the exact payloads the person can read, from the same builder.
- **Permissions screen.** One row per scope with tier badge and a plain-language line, dependency
  messages, an optional end date, and an "Activity" list from the audit log.
- **Editing a pending share.** While a share is `pending`, any change to its grants also updates the
  invite's `scopes` in the same batch, so the list the viewer reviews is what they will get.
- **Pause, stop, leave.** Change `status`. Rules check status on every read, so access ends when the
  change reaches the server.
- **Support signal.** One tap writes `views/support-signal` (date, expiry end of her local day) for each
  active share that has the grant. The viewer sees "asked for some support today" with gentle
  suggestions. No push, so it appears when they next open the app.
- **`lastViewedAt`** is written by the viewer's app and is a courtesy, not a guarantee.
- Limits: 5 shares per owner, invites valid 7 days, single use. ❓

## 10a. Friends and presence

Friends are a second kind of connection, separate from partners and guardians. A **share** gives someone
scoped views of her cycle. A **friend** sees only four things: her name, her avatar, whether she is online,
and the mood she logged today, if she chose to share it. Friends never see any cycle information, and there is
no scope that could add it.

### What a friend sees

| She is                                              | The friend sees                                  |
| --------------------------------------------------- | ------------------------------------------------ |
| Online, mood logged today, sharing is on            | Her avatar in that mood, her name, an online dot |
| Online, no mood logged, or sharing is off           | Her calm avatar, her name, an online dot         |
| Not online or appearing offline, mood shared, fresh | Her avatar in that mood, her name, no dot        |
| Not online, no fresh mood shared                    | Her calm avatar and name, no dot                 |

- **Online** means her app is open and visible and wrote a heartbeat in the last 5 minutes. It only decides the dot.
- **The mood does not depend on being online.** Her presence document holds the mood and `moodAt`, the time it was
  written. Leaving the app, or **Appear offline**, writes `lastSeen: 0` and keeps the mood. A friend shows the mood while
  `moodAt` is less than 24 hours old (`MOOD_VISIBLE_HOURS`), so it is the mood of today and never a stale one. Only
  **Friends can see my mood** turns it off. The rules let a friend read her presence at any time, and do not check
  `lastSeen`, because the mood has to stay readable when she is away.
- **The mood is the one she logged today.** A predicted mood is never sent. Predictions come from her cycle
  phase, so a friend who saw them could work out where she is in her cycle.
- Controls, all in Settings, People: **Friends can see my mood** (on by default, which you asked for),
  **Appear offline**, and per-friend **Remove**. A per-friend mood hide is not built (one document is read by
  all friends). Removing a friend is the way to cut one person off.
- Limits ❓: 20 friends, 10 pending requests. These are my cost and privacy limits, not technical ones.

### Adding a friend by email

![Friends](diagrams/l15-friends.png)

1. She types an email address. `normalizeEmail` lower-cases and trims it and nothing else.
2. The app writes `friendRequests/{id}` with her uid, her verified email, her name and avatar (so the
   recipient knows who it is) and the recipient's email. The id is `fromUid_` plus a hash of the recipient's
   email, so the same request cannot be created twice and a blocked one stays blocked.
3. The app opens the device share sheet with a link to the app. **No email is sent**, there is no backend, so
   the recipient only learns of the request if told, or when they next open the app.
4. The recipient signs in with Google and the app queries `friendRequests` where `toEmail` equals their
   verified address. They see the sender's name, avatar and email, and choose **Accept, Decline or Block**.
5. On accept, the recipient adds the sender to their own `friendUids` and writes the request as accepted.
   The sender's app sees the acceptance and adds the recipient to hers. Each side only ever edits its own
   documents. Until both lists contain the other, neither can read the other.
6. **Removing a friend** deletes them from your own list. They lose sight of you at once. When their app
   finds that it can no longer read you, it removes you from theirs.

An address that has no account just stays pending. The app cannot say whether an address is registered
(that would need a backend, and would leak who uses the app).

### Data and rules

| Path                                 | Holds                                                                    | Read by                                                        | Written by                          |
| ------------------------------------ | ------------------------------------------------------------------------ | -------------------------------------------------------------- | ----------------------------------- |
| `friend-cards/{uid}`                 | name, avatar                                                             | the owner, and each uid in her `friend-lists`                  | the owner                           |
| `friend-lists/{uid}`                 | `friendUids[]`                                                           | **the owner only**                                             | the owner                           |
| `friend-presence/{uid}`              | `lastSeen` (ms), `mood` or null                                          | the owner, and each uid in her `friend-lists` **while online** | the owner                           |
| `friendRequests/{fromUid_emailHash}` | from uid, from email, name, avatar, `toEmail`, `status`, `acceptedByUid` | the sender, and the recipient (verified email match)           | sender (create), recipient (answer) |

```
function isFriendOf(uid) {
  return request.auth.uid in get(/databases/$(database)/documents/friend-lists/$(uid)).data.friendUids;
}
match /friend-cards/{uid} {
  allow get:   if isUser(uid) || isFriendOf(uid);
  allow write: if isUser(uid) && validCard();
}
match /friend-lists/{uid} {
  allow read, write: if isUser(uid) && request.resource.data.friendUids.size() <= 20;   // nobody else
}
match /friend-presence/{uid} {
  allow get:   if isUser(uid) || (isFriendOf(uid) && request.time.toMillis() < resource.data.lastSeen + 300000);
  allow write: if isUser(uid) && validPresence();
}
match /friendRequests/{id} {
  allow create: if isUser(request.resource.data.fromUid) && request.auth.token.email_verified == true
                && request.resource.data.fromEmail == request.auth.token.email.lower()
                && request.resource.data.toEmail == request.resource.data.toEmail.lower()
                && request.resource.data.status == "pending";
  allow get, list: if isUser(resource.data.fromUid) || emailMatches(resource.data.toEmail);
  allow update: if emailMatches(resource.data.toEmail) && onlyStatusChanges()
                && request.resource.data.status in ["accepted", "declined", "blocked"];
  allow delete: if (isUser(resource.data.fromUid) && resource.data.status != "blocked")
                || emailMatches(resource.data.toEmail);
}
```

- **Adding is two steps, one by each person.** After one accepts, the other cannot be read until the sender's app
  adds them back. A card that cannot be read means "removed me" only for a friend whose card was read before
  (`confirmedUids` on her own list). Until then the friend is waiting, stays on the list, and the screen says so. The
  sender's app picks up the answer when the app starts, and when People opens.
- **A friend never sees the other friends.** The list is its own document that only she can read. The card and the
  presence hold no list, and the rules look the list up to decide who may read them. That lookup is one extra billed
  read for each read of a card or presence, so friends cost about twice what the estimate below says.
- **Why the owner may write her own `friendUids` freely.** Adding someone only exposes her own data to that
  person, so there is nothing for another user to abuse. This avoids a billed lookup on every write.
- **The time check is a backstop.** A new read after the 5-minute window is refused by the rules. An already
  open document in someone's cache is not re-checked, so the app also hides the mood after the window, in
  `viewFriend` (tested).
- ❓ `duration.value` appears in community rule examples but not in Firebase's reference. Check it in the Rules
  Playground. Whether a denied read counts as a billed read is also unconfirmed.
- ❓ Rules are not filters: a query must carry the same constraint as the rule. The friend list is therefore
  read document by document, not by a query over `friend-presence`.

### Presence without a backend

Firestore has no "disconnect" hook (Realtime Database does). Presence is therefore a heartbeat.

- While the app is **open and visible** and she has at least one friend, it writes `friend-presence/{uid}`
  every 2 minutes and when her logged mood changes. It also writes on going to the background
  (`visibilitychange`), as a best effort. A closed or crashed app simply stops, and after 5 minutes she
  looks offline.
- A friend's screen reads each friend's presence **on demand**, when the friends strip is visible, and
  repeats every 2 minutes while it stays visible. There are no listeners on friends, because a listener would
  bill a read to every friend on every heartbeat.
- `buildPresence` (tested) is the only code that produces the document. Its input type accepts a logged mood
  and nothing else, so a prediction cannot be passed.

| Load, per person                                        | Writes   | Reads                       |
| ------------------------------------------------------- | -------- | --------------------------- |
| App visible 1 hour a day, with friends                  | about 30 | none from heartbeats        |
| Friends strip visible 30 minutes a day, 20 friends      | none     | about 300 (20 friends × 15) |
| Free daily limit for the whole project (reads / writes) | 20,000   | 50,000                      |

By this estimate the free tier carries on the order of 100 people who use friends heavily every day. ❓ It is
arithmetic, not a measurement, and it is the most expensive feature in the app. If it grows, the options are
Blaze billing (cheap at this size), a longer heartbeat, or Realtime Database presence (which has a real
disconnect hook but caps the free plan at 100 simultaneous connections, which I have not re-checked).

### What can go wrong

| Risk                                                               | What limits it                                                                                 |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Someone sends unwanted requests, or a rude name or avatar          | The request shows the sender's email too. Decline, or Block (sticky). Names are 40 characters  |
| Showing when she is online is itself information                   | Appear offline, mood switch, remove a friend, and friends are limited to 20                    |
| Mood is a health-adjacent signal                                   | Only today's logged mood, only while online, never predicted, one switch to stop it            |
| A friend's app keeps an old mood in its cache                      | `viewFriend` hides it after the window. A modified client could still read what it already got |
| A request to an address that is not an account sits there for ever | Pending requests expire after 30 days and the sender can delete them ❓                        |

## 11. Mood prediction and the theme decision layer

![Theme decision](diagrams/l6-theme.png)

Three small pure modules, in `core`, so every decision can be tested without a browser.

### Mood categories

Each mood log maps to one of five categories: `happy`, `calm`, `energetic`, `low`, `irritable`.
Emotion tags win, in this order: irritable (irritable, angry), low (sad, anxious, tired,
overwhelmed), energetic, happy (happy, content), calm. With no tags, score 1 to 2 is `low`, 3 is
`calm`, 4 is `happy`, and 5 with energy 4 or more is `energetic`.

### Mood predictor

```ts
buildMoodProfile(days, starts, profile): MoodProfile
predictMood(profile, phaseToday, cycleDay): PredictedMood | null
```

The profile groups every past mood log by **where in her cycle it fell**, measured from her actual
period starts: `menstrual`, `follicular`, `fertile`, `early-luteal`, `late-luteal` (the 5 days before
the next start). Entries are weighted by recency (half-life 3 cycles). To predict today, the predictor
looks up the bucket for today's phase and returns the leading category with a confidence.

Evidence rule: at least 3 different cycles and 8 entries in the bucket, otherwise `null`. Confidence is
`high` with 6 or more cycles and the leading category holding 60% or more, `medium` with 3 or more
cycles and 45% or more, otherwise `low`. The same profile feeds the insight "mood by cycle phase", so
the two can never disagree. Cost is O(L) for L logged moods in the last six cycles, at most a few
hundred.

### Theme decider

```ts
decideTheme({
  prefs: { adaptive, baseThemeId, moodMap },
  discreet, overrideToday,
  loggedToday?: MoodCategory,
  predicted?: PredictedMood,
  today, previous?
}): ThemeDecision   // themeId, reason, confidence
```

Rules in priority order, first match wins:

| #   | Condition                                                                         | Result               | Reason      |
| --- | --------------------------------------------------------------------------------- | -------------------- | ----------- |
| 1   | Discreet mode                                                                     | `mono`               | `discreet`  |
| 2   | "Not today" override                                                              | base palette         | `override`  |
| 3   | `adaptive` is `off`                                                               | base palette         | `off`       |
| 4   | A mood is logged today                                                            | `moodMap[category]`  | `logged`    |
| 5   | `adaptive` is `logged+predicted` and the prediction has medium or high confidence | `moodMap[predicted]` | `predicted` |
| 6   | Otherwise                                                                         | base palette         | `base`      |

Stability: a predicted decision is made once a day (kept in the saved mirror by date), so the colour
never flickers. It changes during the day only when she logs a mood, which then wins. Built: the decision
runs in the app shell (`useThemeDecision`, applied by `useApplyPrefs` as the `data-theme` attribute on the
root), and the day's decision is mirrored to `period:theme-applied` so `theme-boot.js` paints it before the
app loads, on that day only. The default palette is `lavender` (the base styles, no attribute). Each mood has
its own palette (`DEFAULT_MOOD_THEMES`: happy sunset, calm ocean, energetic forest, low lavender, irritable
rose). Switching theme is CSS variables only, so React does not re-render. Not built: the `theme-color` meta,
and choosing her own palette for each mood.

Transparency (built): Settings, Look tab, has **Why this colour?**, which shows the reason and, for a prediction, the
evidence ("based on 5 earlier cycles"). The app never shows words such as "you will feel low". Only the
colour changes. A predicted mood theme can feel like a verdict, so `logged` only is one tap away and the
override is always at hand.

Privacy: the decision stays on the device. It is never in a shared view and never shared.

Tests: a table test for every row above; same inputs always give the same output; discreet always wins;
a log always beats a prediction; low confidence never changes the theme; no more than one change a day
without a log; every theme the decider can return passes the contrast checks (the tokens tests).

## 12. Internationalisation

- ✅ Lingui 6 with the native macro transform, PO catalogues, one catalogue chunk per language loaded on
  demand, a pseudo-locale for stress tests.
- ✅ Locale ids are the language only, except Chinese by script (`zh-Hans`, `zh-Hant`). 21 tests cover
  the mapping, including legacy codes and Hong Kong and Taiwan.
- ✅ `activate()` sets `lang`, `dir` and `data-script` on the page, which fonts and tracking rules use.
- 🟡 Dates, numbers and week start use the device's full locale, not the language only. A setting
  overrides it.
- A language is listed only when its manifest status is `released`: complete catalogue, native reviewer,
  font and layout check, RTL check where relevant.
- Fonts: Latin scripts use the self-hosted families. Other scripts use system stacks per `:lang()`.
  Tracking and uppercase are off for non-Latin scripts. IME composition must not submit on Enter.
  ❓ React Aria's built-in labels are not checked for each target language.

## 13. Progressive web app

![Service worker](diagrams/l8-service-worker.png)

✅ built, with two parts left (below). `vite-plugin-pwa` generates the worker (`generateSW`, since there is no
Firebase traffic or custom route to handle yet, so a hand-written worker adds nothing). Updates are by
prompt and never silent (`registerType: "prompt"`): the toast says a new version is ready and "Update now"
reloads, "Later" waits. The build precaches 44 files (about 1.1 MB: the shell, every screen's chunk, fonts,
icons), cleans old caches, and answers navigations with `index.html` except under `/period/storybook/`.
The manifest uses the brand name, `start_url` and `scope` `/period/`, `display: standalone`, and PNG icons
(192, 512 and a maskable one) made from `public/icons/mark.svg`. Settings has an Install section: a button
where the browser offers one, and written steps on iPhone and iPad. After install, or when running installed,
the app asks the browser to keep its storage (`navigator.storage.persist`).

Checked once with a script against the built site (`vite build`, served on localhost under `/period/`): it
loads online, the worker takes control, a reload and a deep link (`/period/calendar`) both work with the
network off, and the manifest has the right scope. It is not yet a test that runs in CI.

Left: that check as a Playwright test in CI, and "last synced", which needs the sync layer. Other languages
are cached on first use once there is more than English.

## 14. Navigation and screens

![App states](diagrams/l5-app-states.png)

![Screen map](diagrams/l9-screens.png)

Path routes under `/period/` (TanStack Router, browser history), five bottom tabs for the owner: Today, Calendar, Insights, People (partners, guardians and friends), Settings. Every screen below is drawn in the [UI blueprint](blueprint/blueprint.html) ([full-page image](blueprint/blueprint.png)). On every route change focus moves to the page heading and
the title updates. Sheets are modal dialogs with a labelled title, a visible close button, a focus trap,
and focus returned on close.

| Screen                       | Data                                | States to design                                                                               |
| ---------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------- |
| Age screen ✅ and blocked ✅ | none stored                         | empty, blocked                                                                                 |
| Sign in                      | Auth                                | offline and never signed in, error, popup blocked                                              |
| Birthday, profile            | `profile/main`                      | birthday (day, month, year), name, "do you track a cycle?", under 16, invalid date             |
| Avatar builder               | `profile/main`                      | hair, hair colour, skin, gender, freckles, eyes, brows, facial hair, surprise me, mood preview |
| Setup                        | `cycle` settings and first log      | steppers for cycle and period ranges, "it varies", "I don't know", saving, offline             |
| Today                        | settings, current month, prediction | empty history, low confidence, variable (range), late, offline, syncing                        |
| Calendar                     | three months                        | loading, empty, likely and possible days                                                       |
| Log sheet                    | one day                             | saving, offline, validation, mark start or not start                                           |
| Insights                     | six or more months                  | too little data, table view, mood by phase                                                     |
| Share, people                | owned shares                        | none yet, pending, active, paused, error                                                       |
| Share, a person              | grants, audit                       | permissions list with tiers, end dates, Preview as, Activity, pause, stop                      |
| People, friends              | `friend-cards`, `friend-presence`   | none yet, request received, request sent, online, offline, removed you, limit reached          |
| Add a friend                 | `friendRequests`                    | email form, invalid address, sent, already pending, blocked, offline                           |
| Today, friends strip         | `friend-presence`, polled           | no friends (hidden), all offline, some online with mood, refreshing                            |
| Shared (viewer)              | grants, views                       | scopes present or not, stale, paused, revoked, expired                                         |
| Settings, Cycle              | `cycle` settings                    | edit ranges, regularity, luteal days, gap tolerance, mode, learning                            |
| Settings, Appearance         | `appearance`                        | palette, mode, adaptive setting, Why this colour, custom themes                                |
| Settings, other              | the rest                            | language list, units, time zone, read-aloud, export, delete                                    |

Components built: Button, Surface, AgeGate and AgeBlocked, Icon, IconButton, Avatar, AvatarBuilder, MoodPicker, OptionGrid, SwatchPicker, FriendStrip, BottomSheet, Stepper, SectionTabs, MonthGrid, DaySheet, UpdateToast, and the settings and insights sections. To build: BottomNav, BottomSheet, EmptyState,
ErrorState, ConfirmDialog, SyncIndicator, UpdateToast, InstallPrompt, MonthGrid, DayCell, FlowPicker,
SymptomChips, MoodScale, BbtInput, RangeStepper (the three-number cycle and period input),
ThemePicker, LanguagePicker, ScopeRow, TierBadge, PreviewAs, RoleBadge, PlanCard, OverlapBadge, Chart
with table view. Every component ships a story with loading, empty, error, offline, large-text and dark
states.

## 15. Accessibility

Target WCAG 2.2 AA. Built in: React Aria primitives, the axe gate on every story, contrast checks on
themes, visible focus (an outline, not a shadow), reduced-motion support.

To build and check: calendar cells with full spoken names ("Tuesday 8 December, period day 2, heavy
flow, predicted"); likely and possible days distinguished by pattern and text, never colour alone;
charts with a summary and a real table; the permissions list reads as a list of switches with the tier
spoken; 44 px touch targets; no horizontal scroll at 320 px or 200% text; swipes with button alternatives;
a live region for sync and errors; regular weight on `prefers-contrast: more`; visible label text
contained in the accessible name. You do the manual pass: VoiceOver on iPhone Safari, TalkBack on Chrome,
and a desktop reader per release. axe finds only part of the problems.

## 16. Design rules

### Squircle corners

Every rounded corner in the app is a **squircle**, not a circular arc: the shape of an app icon, a superellipse
of order 2. That includes `rounded-full`, so avatars, icon buttons, swatches and status dots are squircles too.

- **How.** One rule in `brand.css` sets `corner-shape: squircle` on every box (`*`, `::before`, `::after`,
  `::backdrop`). `border-radius` still says how big a corner is, and `corner-shape` says what curve it follows,
  so neither our components nor Untitled UI's needed any change. The property is not inherited, which is why the
  rule names every box. The concentric-radius rule (`surface-inner`) still works: it only does arithmetic on the radius.
- **Guards.** `pnpm check:squircle` (part of `check:arch`) fails if the base rule is missing or any source sets
  another corner shape. A Storybook story renders real components and checks, in a real browser, that every box
  with a radius reports a squircle on all four corners. Both were seen to fail when the rule was broken.
- **Browser support, plainly.** Chrome and other Chromium browsers have supported `corner-shape` since version 139.
  Safari added it in its preview builds in August 2026 and Firefox has it in Nightly, but I could not confirm it in
  a **stable** Safari or Firefox. Where it is not supported the property is ignored and the corner stays an
  ordinary round one. So on an iPhone today the app is rounded, not yet squircle, and it becomes a squircle by
  itself when Safari ships the property. No script or fallback image is used. ❓ Check an iPhone with each Safari
  update. If you need squircles on every browser now, the cost is a per-element SVG mask or clip path, which
  is heavier and breaks rings and outlines.
- **Not covered.** Inside a drawing (the avatar faces, the icons) shapes are SVG and are not boxes, so the rule
  does not touch them. The avatar's outer clip is a box and is a squircle.

### Type weights

Josefin Sans at 108% size-adjust reads heavy, so every weight is 100 lighter than the usual default:
**body 400**, medium 400 (was 500), semibold 500 (was 600), bold 600 (was 700). They are set as theme
tokens (`--font-weight-medium`, `-semibold`, `-bold` in `brand.css`), so they apply to every component without
editing it. Josefin Sans is a variable font (100 to 700), so each of those is a real weight. Instrument Serif,
Tenor Sans and DM Mono have one weight each, so `font-synthesis-weight: none` stops the browser drawing a fake
bold on them. ❓ Judge it on a device and tell me if it is still heavy or now too thin.

### Long screens: steps and tabs

A screen or form that grows long is split, never left as one scroll. A form with several ideas becomes a
`Stepper` (cycle setup, the cycle settings): one idea per step, a progress bar, "Step 2 of 4", Back and Next,
every answer kept when she goes back, and the step's title takes focus. A screen with several parts becomes
`SectionTabs` (Settings, Insights, the avatar builder): named tabs, one part in the page at a time. A list
that is long becomes pages with a stepper, as the calendar does by month.

### Calendar day states

Logged and unlogged days must never look alike, because one is a fact and the other is the app's guess.
`calendarDayState` (in `core`, tested) gives each day exactly one state, most certain first:

| State             | Meaning                                                                | Drawn as                                       | Said as (accessible name)     |
| ----------------- | ---------------------------------------------------------------------- | ---------------------------------------------- | ----------------------------- |
| Logged period     | She logged bleeding                                                    | Solid fill                                     | "period, logged"              |
| Assumed period    | Due, never logged, so assumed (not stored)                             | Dotted outline, light tint and a question mark | "period, assumed, not logged" |
| Likely period     | Forecast: her usual period length from the median start                | Solid outline, light tint                      | "period, likely"              |
| Possible period   | Forecast: the days the start could shift to (the middle 50% of starts) | Dashed outline, diagonal hatch                 | "period, possible"            |
| Fertile, likely   | Forecast, 50% or more                                                  | Teal tint, underline                           | "fertile, likely"             |
| Fertile, possible | Forecast, 15% or more                                                  | Teal dots, dashed outline                      | "fertile, possible"           |

The widest range (the middle 90% of starts) is drawn too, as "period, less likely", with a faint dotted outline and no fill: the middle 50% holds the true start only about half the time, so leaving the rest out would promise too much. Spotting counts as part of a period when it touches bleeding (a run of logged flow days with at least one light, medium or heavy day), and spotting on its own is not a period. Logging flow completes the period around it (`planPeriodDays`): days between it and a logged flow day up to six apart are filled with the lighter flow, and "when did this period start" goes back up to seven days. The first day of a period is never asked for in the log sheet: it is worked out from the flow days. A start she confirmed herself (the "did your period start" question) is ignored when it falls less than the shortest cycle (10 days) from another start (after any start she took away is removed, so she can move a start to a later day), so the data can never describe a one-day cycle.

Tapping an assumed day opens the question: **it started that day** (becomes logged), **it started another
day** (opens the log sheet), or **it has not come yet** (stops the assumption and shows the period as late).

### Icons first

Small phones (320 px wide, large text) cannot fit words everywhere, so a control uses an icon when its meaning
is clear and a word when it is not.

- **Tabs:** icon only below 360 CSS px, with the label shown on the selected tab. At 360 px and wider, icon and
  label. A setting, "Always show labels", overrides both.
- **Icon buttons:** 44 px square, an accessible name (`aria-label`) that is a full translated phrase ("Add a
  friend", not "Add"), and a text label in the long-press tooltip for sighted users. Icons are decorative to a
  screen reader (`aria-hidden`) when the control has its own name.
- **Never icon-only:** primary actions (Continue, Done, Share for 30 days), anything destructive, anything
  that changes who can see her data, and any state where meaning depends on colour.
- **Status uses icon plus pattern, never colour alone:** online is a dot with a ring, flow is a drop that
  fills, tiers are one, two or three marks.
- **Icon set ❓:** not chosen. It needs a permissive licence (Untitled UI's free icons have not been checked),
  a stroke style that matches the flat look, and tree-shaking so only used icons ship. The blueprint uses
  placeholder line icons.
- **Tested at 320 px** in Storybook with the axe check, text at 200%, and a screenshot of each screen.

- Flat: shadow utilities are cleared in the theme and CI fails if one is generated. Rings are borders.
  Overlays get a border and a scrim.
- Fonts: Instrument Serif (display, large only), Josefin Sans at 108% size-adjust (body, 400 weight for
  text, 300 only at about 20 px and above), Tenor Sans (small tracked labels), DM Mono (data).
- Optical centring with `text-box: trim-both cap alphabetic`, tracked labels compensated, an offset map
  for asymmetric icons. ❓ Not yet used on a real element.
- Concentric corners from radius, padding and border. Spacing snapped with `round()`.
- Motion: only `transform` and `opacity`; `will-change` only during enter and exit and only in
  `motion.css`; `transition-all` banned; reduced motion honoured.

## 17. Reminders and read-aloud

- No push without a backend. A calendar file (ICS) built in the browser: date-only events for the likely
  and possible period days, floating local-time alarms for daily check-ins, stable ids so re-importing
  updates events in most calendar apps. It is a snapshot and goes stale as predictions change. A viewer
  can build the same kind of file from the views they are allowed to read, and no more.
- Read-aloud uses the device's own local voices only, so health text never goes to a network voice.
  Always started by the user, read in sentence chunks, voice, speed and pitch saved on the device,
  hidden when no voice matches the language.

## 18. Testing

| Level                       | Tool                                                               | Covers                                                                                                                                                                                                                                                                                                                           | Status           |
| --------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| Unit                        | Vitest                                                             | tokens (11), i18n (21), age rules (8), `core` (116: cycle personas, backtest, assumed periods, profile rules, avatar traits, cache window, friend presence, revisions), `avatars` (22), `web` (14: age rules, Firebase config check), `data` (10: Predictor Service), later: mood predictor, theme decision table, access policy | ✅ so far        |
| Architecture                | dependency-cruiser, structure and graph checkers                   | cycles, layers, folders, packages                                                                                                                                                                                                                                                                                                | ✅ 23 tool tests |
| Component and accessibility | Storybook with Vitest in Chrome                                    | 21 stories (a main story per component, plus one Variants story that shows the options side by side), axe on each, interaction tests                                                                                                                                                                                             | ✅               |
| Security rules              | Manual: Rules Playground and the real app with two Google accounts | [RULES-CHECKLIST.md](RULES-CHECKLIST.md), re-run after any rules change. No automated test                                                                                                                                                                                                                                       | 🟡               |
| Offline and end to end      | Playwright                                                         | offline log and reload, second device, update prompt, time zones                                                                                                                                                                                                                                                                 | 🟡               |
| Performance                 | Lighthouse, render-count and heap tests                            | budgets in the HLD                                                                                                                                                                                                                                                                                                               | 🟡               |
| Manual                      | you, on devices                                                    | screen readers, install, Safari storage                                                                                                                                                                                                                                                                                          | 🟡               |

## 19. CI and environments

✅ Written, not yet run on GitHub: `ci.yml` and `deploy.yml` (app at `/period/`, Storybook at
`/period/storybook/`). 🟡 To add: end-to-end job, Lighthouse,
keyless deploy of rules and indexes before the site. One production Firebase project
([PROJECT.md](PROJECT.md) decision 4).

## 20. Performance

See [HLD.md](HLD.md) sections 5 to 9: lazy-loading boundaries, memory rules, rendering rules, cost per
operation, and the budgets with today's measurements.

## 21. Observability

None in v1: no analytics, no crash reporting ([PROJECT.md](PROJECT.md) decision 3). Failures are shown
to the user as messages and reproduced from tests.

## 22. What exists in the repo today

| Area                                                                                 | Built | Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------ | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Monorepo, hooks, CI files, architecture gates                                        | ✅    | 12 pipeline checks green locally                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Themes: 6 palettes, generator, checks, Vite plugin                                   | ✅    | 11 tests, 360 hues × 4 chroma levels pass AA                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| i18n: Lingui, negotiation, activation                                                | ✅    | 21 tests, 13 messages extracted                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| UI: Surface, fonts, brand, motion                                                    | ✅    | built CSS has no shadow utilities                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Storybook and accessibility gate                                                     | ✅    | 11 stories pass, a seeded violation fails with three named rules                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Age screen (16+)                                                                     | ✅    | 8 unit tests, 1 interaction story                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Cycle engine and predictor (`core`)                                                  | ✅    | 114 tests: starts, missed logs, assumed periods, calendar day states, human avatar traits, blend, skewed ranges, fertile probabilities, phase, cache-window merge, profile rules, email, friend presence, revision checks, seeded backtest                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Predictor Service (`data`)                                                           | ✅    | 10 tests: load, observe, rebuild, answers, memo, serialised writes, failed save                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Avatar drawing library (`avatars`)                                                   | ✅    | 26 tests: every value of all 10 traits draws, no NaN, safe SVG text, every trait but gender changes the picture, every emotion tag differs, facial hair follows the head hair unless it has its own colour, eye shapes always differ in every expression, a custom mood draws from the parts, freckles stay on the cheeks and clear of the eyes, no frame, presets, speed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Component system (`ui`)                                                              | ✅    | Icon, IconButton, Avatar, AvatarBuilder, MoodPicker, OptionGrid, SwatchPicker, FriendStrip, all with Lingui text                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Storybook stories for them                                                           | ✅    | one main story per component and one Variants story for those with options, each also an accessibility test; Playground for the avatar with a control for every trait, builder with state, presence board                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Prediction research and evidence                                                     | ✅    | [PREDICTION.md](PREDICTION.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Mood predictor and theme decider (`core`)                                            | ✅    | 53 tests: phase and mood prediction from cycle and logged moods, theme decision table, never shown to friends                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| App shell (`web`)                                                                    | ✅    | 9 tests and 1 story: code-based TanStack Router under `/period/`, five tab routes loaded on demand, tab bar, skip link, focus and announcement on navigation, stores for session, clock, prefs, sync and ui, query provider; screens are placeholders                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Access policy (`core`)                                                               | ✅    | 48 tests: scope catalogue with tiers and dependencies, who may read (19 shared cases), who may grant (shared cases, with no sign-in step-up), the share lifecycle checked move by move, recent sign-in to the second                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Onboarding after the age screen (`web`)                                              | ✅    | 13 tests and 1 story: name, full birthday (owner only), "do you track a cycle?", then a built face or one of six animals; the profile is kept on the device, validated on read, behind one store (`use-profile`) where Firestore goes later; under 16 blocks                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Cycle setup and Today (`web`)                                                        | ✅    | 17 tests and 6 stories: cycle setup (regularity, three-number steppers for cycle and period, optional last start), the cycle forecast on Today (day count, likely and possible range, fertile days, "Why this?"), the assumed-start question, late, possibly missed and paused wording, and a log sheet (Vaul) with flow icons; the cycle profile, logged days and learned history are kept on the device behind stores and the predictor's ports                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Calendar (`web`)                                                                     | ✅    | 3 tests and 3 stories: one month at a time (12 months back, 3 ahead), each day in the state the engine gives it with its own pattern and its words as the accessible name, a legend, keyboard movement by day and week, a day sheet with the assumed-period question, and logging or removing from the sheet; non-trackers see a short note and no tab                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Insights (`web`)                                                                     | ✅    | 6 tests and 4 stories: two tabs (Cycle, Mood): cycle length bars with a table view, period length, and mood by cycle phase in soft pastel colours from `buildMoodProfile`, each phase saying "not enough logs yet" until it has the evidence the predictor needs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Mood logs (`web`)                                                                    | ✅    | 8 tests: the face she picks on Today is saved per day on this device (`period:moods`), read back as the same category, damaged entries dropped                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Settings (`web`)                                                                     | ✅    | 5 tests and 7 stories: four tabs (You, Cycle, Look, App): name, avatar and "I track a cycle"; the cycle profile in four steps (regularity, numbers, right now, fine tuning) validated before saving; light or dark, palette and the day the week starts on; install; a JSON download of everything, a calendar file (.ics, date-only events, plain names in a discreet look) and delete-everything with a confirmation                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Adaptive colours (`web`)                                                             | ✅    | 8 tests and 3 stories: the decision table wired to the app (discreet, Not today, off, logged, predicted from her own logs for this part of her cycle), a daily mirror so the boot script paints the same colour, Settings controls and Why this colour, and Not today on Today; checked in a browser for each row                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Progressive web app (`web`)                                                          | ✅    | prompt-based updates, 44 precached files, manifest and icons, offline reload and deep link checked once by script; see section 13                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Sign-in and owner rules (`firebase`, `web`, `firestore.rules`)                       | ✅    | 6 auth-service tests and 5 session-store tests, 2 stories, `tools/check-rules.mjs` (7 tests): optional Google sign-in behind a lazy chunk, an Account section in Settings (signed out, signed in, not set up, offline, blocked window), rules for the owner's own data only, ending in a default deny. Not tested against Firebase: there are no projects yet, so sign-in and the rules have never run for real (see [RULES-CHECKLIST.md](RULES-CHECKLIST.md))                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Account sync (`firebase`, `data`, `web`)                                             | ✅    | 21 tests in `firebase` and 31 in `data` against an in-memory store, 10 on the stores' port: the write batcher (one batch per quiet moment, `rev` and the manifest counter raised together, refused batches reported), the manifest bridge (a document is fetched only when its counter differs, a never-written document costs no read), and the sync itself. Signed in, her profile, cycle settings, logged days, moods and learned history are written to her account and changes from another device arrive. First sign-in: an empty account gets the device's data, an empty device takes the account's, and if both have data she chooses to combine (the device wins where both have a day, nothing lost) or use the account's (asks once more). Delete-everything signs her out first and leaves the account's copy. Months on show: 12 back to 3 ahead. The Firestore code loads on sign-in in its own 539 kB chunk. **Never run against Firebase**, so it is untested end to end On another device: "I already have an account" on the first screen signs in before any question, and an account that has her details skips the age question and setup. A device with only setup answers takes the account's data without asking. Changes made offline or signed out set a flag, and the next start meets the account first (combine), so two devices that were offline both keep everything. Her own changes in flight are never overwritten by an older copy from the account. Learned history from two devices is joined. Data from another Google account on a shared device is never sent to this one. People offers invites and the support signal only to someone who tracks a cycle: a person who does not can still accept an invite to see someone else, and add friends. Each logged day and mood carries the time of her last change (`updatedAt`, her device's clock), and when two devices changed the same day the later change wins, on pull and when combining. A deletion applies when it arrives: there is no tombstone, so an edit and a deletion of the same day are settled by arrival order. A device with a wrong clock can win unfairly. |
| Sharing: rules, builders, service, People (`core`, `data`, `firestore.rules`, `web`) | ✅    | Rules for shares, grants, views, invites, audit and the two shared lists; builders that take only what a scope allows (`buildPeriodWindowView`, `buildPhaseView`, `buildFertilityWindowView`, `buildSupportSignalView`); a share service (create, scopes, pause, stop, accept, leave, read, publish, withdraw) checked against the access policy; a People screen with invite links (`/join#token`, tied to the invited Google address), switches per person, and what each person sees in words. Never run against real Firebase                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Support signal (`web`)                                                               | ✅    | One tap on People tells each active share that has it on; the view holds a date and an expiry, no reason; it can be taken back; the viewer reads it as "could use some support today"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Friends (`core`, `data`, `firestore.rules`, `web`)                                   | ✅    | `friend-cards`, `friend-presence` and `friendRequests` rules; a friend service (request by address, accept, decline or block, settle accepted requests, remove, heartbeat, a friend who can no longer be read is dropped); a heartbeat every two minutes while visible and offline on hide; "Friends can see my mood" and "Appear offline"; limits of 20 friends and 10 open requests kept by the app. Never run against real Firebase                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Read-aloud, own colour palette, language picker (`web`, `i18n`)                      | ✅    | Speech synthesis for the forecast; a palette made from one colour; Hindi, Bengali and Spanish released. The translations were written by an AI and need a native speaker's review, health wording first                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Not started                                                                          | 🟡    | The units setting (there is no temperature entry to apply it to, so it waits for BBT logging), the 60-day device cache window, deleting the account's copy, appearance, regional and privacy settings in the account, real Firebase projects and running `docs/RULES-CHECKLIST.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

Committed on the `feat/initial-app` branch. About 3,000 lines of our own code, excluding copied Untitled UI source.

## 23. Assumption register

Re-checked on 8 December 2026 against primary sources, by running code, or by measurement. ✅ confirmed,
🔁 changed after the check, ❌ wrong and corrected, ❓ still unverified, with what is needed to settle it.

### Confirmed

| Assumption                                                                                                                                                            | Evidence                                                                                                                                                                                                                                                                                                                                                  |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule lookups (`get`, `exists`, `getAfter`) are billed as reads, even when rejected                                                                                    | [Firestore pricing](https://firebase.google.com/docs/firestore/pricing)                                                                                                                                                                                                                                                                                   |
| Lookup limits: 10 per request, 20 per batch                                                                                                                           | Firebase rules documentation (read earlier)                                                                                                                                                                                                                                                                                                               |
| A listener offline for over 30 minutes is billed as a new query when it reconnects                                                                                    | [Firestore pricing, "Listening to query results"](https://firebase.google.com/docs/firestore/pricing)                                                                                                                                                                                                                                                     |
| Free tier: 50,000 reads, 20,000 writes, 20,000 deletes a day, 1 GiB stored                                                                                            | [Firestore quotas](https://firebase.google.com/docs/firestore/quotas)                                                                                                                                                                                                                                                                                     |
| A Firestore document is at most 1 MiB                                                                                                                                 | Same page                                                                                                                                                                                                                                                                                                                                                 |
| Rules have `String.lower()` and the claims `email` and `email_verified`                                                                                               | [rules.String](https://firebase.google.com/docs/reference/rules/rules.String), [rules.firestore.Request](https://firebase.google.com/docs/reference/rules/rules.firestore.Request)                                                                                                                                                                        |
| `memoryLocalCache`, `persistentLocalCache` and `persistentMultipleTabManager` exist                                                                                   | [Offline data](https://firebase.google.com/docs/firestore/manage-data/enable-offline)                                                                                                                                                                                                                                                                     |
| `updateCurrentUser(auth, user)` exists and fails only across Firebase projects                                                                                        | [Auth reference](https://firebase.google.com/docs/reference/js/auth)                                                                                                                                                                                                                                                                                      |
| `terminate`, `waitForPendingWrites`, `clearIndexedDbPersistence` exist and behave as in section 6                                                                     | [Firestore reference](https://firebase.google.com/docs/reference/js/firestore_)                                                                                                                                                                                                                                                                           |
| `text-box` works in Chrome 133, Safari 18.2 and Firefox 154                                                                                                           | [web.dev, August 2026](https://web.dev/blog/web-platform-08-2026): "Baseline Newly available"                                                                                                                                                                                                                                                             |
| `corner-shape: squircle` works in Chromium from version 139, and Chrome 158 reports it as `superellipse(2)`                                                           | Ran it here in Chrome 158. [Support write-ups](https://css-tricks.com/what-can-we-actually-do-with-corner-shape/) list Chrome 139 as the first. Safari preview builds from August 2026 and Firefox Nightly have it too                                                                                                                                    |
| Untitled UI's open-source React components are MIT                                                                                                                    | [untitleduico/react](https://github.com/untitleduico/react/blob/main/README.md). Pro components are paid and not used                                                                                                                                                                                                                                     |
| TanStack Router 1.171 supports React 19, `createHashHistory` and `createBrowserHistory`, code-based routes, `lazyRouteComponent`, and Valibot through Standard Schema | npm peer ranges, [history types](https://tanstack.com/router/latest/docs/framework/react/guide/history-types), [search params](https://tanstack.com/router/latest/docs/framework/react/guide/search-params), [`lazyRouteComponent`](https://tanstack.com/router/v1/docs/framework/react/api/router/lazyRouteComponentFunction). Not installed or run here |
| Browser history with a `basepath` is a supported router option                                                                                                        | TanStack Router discussions and issues use `basepath: '/base'`. Not run here                                                                                                                                                                                                                                                                              |
| GitHub Pages serves a custom `404.html` for paths it does not have                                                                                                    | [GitHub Docs: custom 404 page](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site)                                                                                                                                                                                                  |
| The Firebase console has a Rules Playground for simulating requests                                                                                                   | [Firebase docs](https://firebase.google.com/docs/rules/simulator). It is quick validation, and Firebase recommends the emulator for full tests                                                                                                                                                                                                            |
| Safari deletes script-writable storage after 7 days of Safari use without interaction, but not for Home Screen web apps, which have their own counter                 | [WebKit, ITP 7-day cap](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/). Home Screen apps get the same quota as Safari, and may request `persist()` ([WebKit storage policy](https://webkit.org/blog/14403/updates-to-storage-policy/))                                                                                         |
| Prediction research figures (Bull, Wilcox, FIGO, ACOG, Li)                                                                                                            | [PREDICTION.md section 1](PREDICTION.md). Two small citation errors were fixed                                                                                                                                                                                                                                                                            |
| Web bundle 315 kB raw and 98 kB gzipped, CSS 70 kB and 12.5 kB, 13 messages                                                                                           | Rebuilt and re-counted                                                                                                                                                                                                                                                                                                                                    |
| `core` passes in 7 time zones (UTC, +14, -11, Kolkata, São Paulo, Lord Howe, Apia)                                                                                    | Ran the suite under each `TZ`. Not yet a CI job                                                                                                                                                                                                                                                                                                           |

### Changed or wrong

| Earlier claim                                                | Finding                                                                                                                                                                                                               |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ❌ "Rules might read the sign-in time (`auth_time`)"         | Not among the claims Firebase documents for rules. Sharing her fertile days no longer asks for a recent sign-in at all (section 4, section 5)                                                                         |
| ❌ "Firestore's default cache is 40 MB"                      | Not stated for the web. Firebase documents 100 MB only for Apple and Android. The claim is removed. It no longer matters, as the cache window keeps the data near 1 MB                                                |
| 🔁 Month document "up to 150 KB", five months "about 0.6 MB" | Measured: 11.5 KB typical, 70 KB worst with 2,000 ASCII characters every day, 191 KB worst with 3-byte scripts (Hindi, Japanese, Chinese). Five months: 0.34 MB or 0.93 MB worst case. A typical year is about 140 KB |
| 🔁 "Safari may evict data for sites that are not installed"  | Narrower: the 7-day rule is about a site not used in Safari for 7 days. Installed (Home Screen) apps are exempt. Eviction under storage pressure is least-recently-used                                               |
| 🔁 `clearIndexedDbPersistence()` as the way to prune         | Firebase calls it "primarily intended" for tests, it deletes pending writes, and it is not a secure erase. Using it is off-label (section 6)                                                                          |
| 🔁 "Fonts 185 kB across 11 files"                            | True for the `.woff2` files. The build also emits 8 legacy `.woff` files (99 kB) that the service worker must not precache                                                                                            |
| 🔁 "No birth date is stored"                                 | Superseded by your decision to store a birthday, owner only                                                                                                                                                           |
| 🔁 Li 2022 "beat CNN, RNN and LSTM"                          | The paper says neural-network and summary-statistic baselines. The model names were not confirmed                                                                                                                     |
| 🔁 CI guard against `Date` in `core`, `ui`, `data`           | Described as if it existed. It does not (section 8)                                                                                                                                                                   |

### Still unverified

| Assumption                                                                                                    | What would settle it                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ❓ The invite and accept flow works with rules and `getAfter()` alone                                         | Run the cases in [RULES-CHECKLIST.md](RULES-CHECKLIST.md) by hand, then once with two real Google accounts. `getAfter()` cannot be simulated in the Playground, so use the real app |
| ❓ Email-bound invites work when the typed address differs in dots or a `+tag`                                | Two real Google accounts. Only ordinary Google accounts are supported (no Workspace domains)                                                                                        |
| ❓ A viewer's shared screen costs 25 to 40 billed reads, and the revision check cuts it                       | Firebase console usage tab, before and after                                                                                                                                        |
| ❓ `duration.value(5, 'm')` and `request.time` comparisons work in rules for the presence document            | Rules Playground. The function appears in community examples, not in Firebase's reference                                                                                           |
| ❓ A read denied by rules is billed as one read                                                               | Firebase console usage tab while polling an offline friend                                                                                                                          |
| ❓ The friends cost estimate (about 100 heavy daily users on the free tier)                                   | Usage tab with two or three test accounts, then scale the arithmetic                                                                                                                |
| ❓ A static `404.html` makes deep links and refreshes work under `/period/` on GitHub Pages                   | First deploy: open `/period/calendar` in a new tab                                                                                                                                  |
| ❓ Two Firestore instances (persistent and memory) coexist, share one signed-in user, and keep tokens in step | A small test page in Chrome and Safari                                                                                                                                              |
| ❓ `clearIndexedDbPersistence()` with another tab open fails with `failed-precondition`                       | Same test page, two tabs                                                                                                                                                            |
| ❓ Google's consent screen needs privacy-policy and terms links for a published app                           | Check the Branding page when the Google Auth platform is set up. Sign-in with only `openid`, `email` and `profile` is the lowest-review case                                        |
| ❓ The 108% size adjustment for Josefin suits every text size                                                 | Tune in Storybook at several sizes                                                                                                                                                  |
| ❓ `text-box` trims correctly on our real headings                                                            | Visual check on devices                                                                                                                                                             |
| ❓ Squircle corners appear in stable Safari and Firefox                                                       | Not confirmed for either. Check an iPhone after each iOS update. Until then those browsers show ordinary round corners                                                              |
| ❓ React Aria's built-in labels exist in your target languages                                                | Check each locale when it is added                                                                                                                                                  |
| ❓ The service worker and `vite-plugin-pwa` plan                                                              | Build it. Not started                                                                                                                                                               |
| ❓ The cycle constants, mood thresholds and confidence cut-offs predict real people                           | Real, consented data. The backtest uses simulated people ([PREDICTION.md section 8](PREDICTION.md))                                                                                 |
| ❓ A mood colour is welcome, not unsettling                                                                   | Your judgement, then a few users                                                                                                                                                    |
| ❓ Performance and memory budgets in the HLD                                                                  | Playwright heap and Lighthouse runs. Only the forecast time (0.14 ms in Node) and bundle sizes are measured                                                                         |
