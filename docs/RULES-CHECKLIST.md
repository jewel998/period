# Security rules: manual checklist

The security rules are the only thing that stops one person reading another's data, because there is no
backend. They are not tested automatically (the Firestore emulator needs Java, and you decided not to use
it), so **run this list by hand before the first release, and again after any change to `firestore.rules`.**
Each row is one request and the answer it must get. A row that gets the wrong answer is a bug, in either
direction: "allowed" when it should be denied leaks data, "denied" when it should be allowed breaks the app.

## How to run it

1. **Rules Playground** (quick). Firebase console, Firestore Database, Rules, **Rules Playground**
   ([Firebase docs](https://firebase.google.com/docs/rules/simulator)). Pick the request type (`get`, `list`,
   `create`, `update`, `delete`), the document path, whether the request is authenticated, and the user id.
   For `create` and `update`, paste the document body. It says allowed or denied and shows which rule line
   decided. ❓ I have not used it with these rules. Check whether it lets you set the token's `email` and
   `email_verified` claims. If it does not, the email rows need the real app (below).
2. **Two real Google accounts** (needed for anything about email, and for `getAfter()`, which the
   Playground cannot simulate). Sign in as account A in one browser profile and as account B in another. Run
   the invite, accept, friend request and sharing flows from the app and check what each side can see.
3. **Record the date and the result** in the last column. A row without a result is not done.

## Fixture

| Name | Role                                                            |
| ---- | --------------------------------------------------------------- |
| A    | The owner. Has a share to B and a friend F                      |
| B    | An active viewer of A's share                                   |
| C    | A stranger: signed in, no relationship                          |
| F    | A friend of A (A's `friend-lists/A` contains F and the reverse) |
| N    | Not signed in                                                   |

## Private data and the manifest

Rows 1 to 10 are the owner's own data. Rows 11 to 41 are shares, grants, views, invites and audit entries, and rows 42 to 65 are friends. All of them are written. Two limits are the app's and cannot be a rule, because rules cannot count documents: five shares per owner (row 13 should read "allow" for the rules) and, for friends, 20 friends and 10 open requests.

| #   | Who | Request                                                     | Expected | Result |
| --- | --- | ----------------------------------------------------------- | -------- | ------ |
| 1   | A   | get, create, update `users/A/months/2026-12`                | allow    |        |
| 2   | A   | get, update `users/A/meta/manifest`                         | allow    |        |
| 3   | A   | get `users/A/profile/main` (holds the birthday)             | allow    |        |
| 4   | B   | get `users/A/months/2026-12`                                | deny     |        |
| 5   | C   | get `users/A/profile/main`                                  | deny     |        |
| 6   | F   | get `users/A/profile/main`, `users/A/patterns/x`            | deny     |        |
| 7   | N   | get any document                                            | deny     |        |
| 8   | A   | update `users/A/months/2026-12` with a 2,001-character note | deny     |        |
| 9   | A   | update a month with a day key `32` or a bad `tz`            | deny     |        |
| 10  | A   | update `settings/cycle` with a shortest cycle of 3 days     | deny     |        |

## Shares, grants and views

The expected results for the read and grant cases come from `packages/core/src/constants/access-cases.ts`, which the access policy is tested against. When a rule here changes, add the case there first.

| #   | Who | Request                                                                     | Expected    | Result |
| --- | --- | --------------------------------------------------------------------------- | ----------- | ------ |
| 11  | A   | create `shares/s1` with `ownerUid` A                                        | allow       |        |
| 12  | A   | create a share with `ownerUid` C                                            | deny        |        |
| 13  | A   | create a sixth share                                                        | deny        |        |
| 14  | B   | get `shares/s1` (viewer, active)                                            | allow       |        |
| 15  | C   | get `shares/s1`                                                             | deny        |        |
| 16  | A   | create `grants/period-window`                                               | allow       |        |
| 16a | A   | one batch: create share `s2`, its grants and `invites/t2`, with audit entry | allow       |        |
| 17  | A   | create `grants/fertility-window` with no `period-window` grant              | deny        |        |
| 18  | A   | create a grant named `mood`                                                 | deny        |        |
| 19  | B   | create any grant                                                            | deny        |        |
| 20  | B   | get `views/period-window` with the grant present                            | allow       |        |
| 21  | B   | get `views/phase` with no `phase` grant                                     | deny        |        |
| 22  | B   | get a view whose grant `expiresAt` has passed                               | deny        |        |
| 23  | B   | get a view while the share status is `paused` or `revoked`                  | deny        |        |
| 24  | B   | get `views/identity` with no grant, share active                            | allow       |        |
| 25  | B   | get `views/identity` when the share is `paused`                             | deny        |        |
| 26  | B   | write any `views/*` document                                                | deny        |        |
| 27  | A   | delete `grants/phase`, then delete `views/phase`                            | allow       |        |
| 28  | B   | update `shares/s1` field `lastViewedAt`                                     | allow       |        |
| 29  | B   | update `shares/s1` field `status` or `ownerUid`                             | deny        |        |
| 31  | B   | create `audit/e1`, then update or delete it                                 | allow, deny |        |

## Invites by email (needs two real accounts)

| #   | Who                                | Request                                                                           | Expected | Result |
| --- | ---------------------------------- | --------------------------------------------------------------------------------- | -------- | ------ |
| 32  | A                                  | create `invites/t1` with `inviteeEmail` in lower case                             | allow    |        |
| 33  | A                                  | create an invite with an upper-case `inviteeEmail`                                | deny     |        |
| 34  | B signed in as the invited address | get `invites/t1`                                                                  | allow    |        |
| 35  | C signed in as another address     | get `invites/t1` with the right token                                             | deny     |        |
| 36  | B with an unverified email         | get `invites/t1`                                                                  | deny     |        |
| 37  | B                                  | list `invites`                                                                    | deny     |        |
| 38  | B                                  | accept in one batch: share `viewerUid` B and `active`, invite `used`, audit entry | allow    |        |
| 39  | B                                  | accept a second time, or an expired invite, or a used one                         | deny     |        |
| 40  | B                                  | set `viewerUid` on a share that already has one                                   | deny     |        |
| 41  | B                                  | update the share without the invite being marked used in the same batch           | deny     |        |

## Friends

| #   | Who                                  | Request                                                                          | Expected | Result |
| --- | ------------------------------------ | -------------------------------------------------------------------------------- | -------- | ------ |
| 42  | A                                    | get, update `friend-cards/A`                                                     | allow    |        |
| 43  | F                                    | get `friend-cards/A`                                                             | allow    |        |
| 44  | C                                    | get `friend-cards/A`                                                             | deny     |        |
| 45  | A                                    | update `friend-lists/A` with 21 entries in `friendUids`                          | deny     |        |
| 46  | F                                    | update `friend-cards/A`, or get `friend-lists/A`                                 | deny     |        |
| 47  | F                                    | get `friend-presence/A` when `lastSeen` is under 5 minutes old                   | allow    |        |
| 48  | F                                    | get `friend-presence/A` when `lastSeen` is 0 or hours old (she is not here)      | allow    |        |
| 49  | A                                    | get `friend-presence/A` when `lastSeen` is old                                   | allow    |        |
| 50  | C                                    | get `friend-presence/A`                                                          | deny     |        |
| 51  | A                                    | write `friend-presence/A` with `lastSeen` equal to the server time               | allow    |        |
| 52  | A                                    | write `friend-presence/A` with `lastSeen` an hour in the future                  | deny     |        |
| 53  | A                                    | write `friend-presence/A` with the offline marker time and a `mood` and `moodAt` | allow    |        |
| 53a | A                                    | write `friend-presence/A` with `moodAt` an hour in the future                    | deny     |        |
| 54  | F                                    | write `friend-presence/A`                                                        | deny     |        |
| 55  | A                                    | remove F from `friend-lists/A`, then F gets `friend-presence/A`                  | deny     |        |
| 56  | A                                    | create `friendRequests/A_<hash>` with `fromEmail` equal to A's verified email    | allow    |        |
| 57  | A                                    | create a request with a different `fromEmail`, or `status` accepted              | deny     |        |
| 58  | A                                    | create the same request id a second time                                         | deny     |        |
| 59  | F signed in as the `toEmail` address | query `friendRequests` where `toEmail` equals their email                        | allow    |        |
| 60  | C                                    | get that request, or query for another person's `toEmail`                        | deny     |        |
| 61  | F                                    | update the request `status` to accepted, declined or blocked                     | allow    |        |
| 62  | F                                    | update the request `fromEmail` or `toEmail`                                      | deny     |        |
| 63  | A                                    | delete the request while `pending`                                               | allow    |        |
| 64  | A                                    | delete the request after F blocked it                                            | deny     |        |
| 65  | F                                    | delete the request                                                               | allow    |        |

## Last checks

| #   | Request                                                                          | Expected                                              | Result |
| --- | -------------------------------------------------------------------------------- | ----------------------------------------------------- | ------ |
| 66  | Any collection not named above, for any user                                     | deny                                                  |        |
| 67  | A deletes her own `users/A/...` documents and the account                        | allow                                                 |        |
| 68  | One viewer opening the shared screen: count billed reads in the usage tab        | about 25 to 40 before the revision check, fewer after |        |
| 69  | A friend polling an offline friend: does a denied read show up as a billed read? | note the answer in LLD section 23                     |        |
