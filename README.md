# HIIT Co. Hub

A mobile-first, installable React + TypeScript member app for HIIT Co., Christchurch. Members sign in with GymMaster to see their own name, total visits and attendance when available. A separate, explicitly selected fictional demo retains staff previews and browser-local training logs. Member workouts come from the published Workout Builder feed; events are managed through the Control Room; Connect supports opt-in member discovery, connection requests and direct messages.

## Run locally

Use Node.js 22.12+ (validated on 24) and npm.

```sh
npm ci
npm run dev
```

Run these commands from the repository root. Vite serves the frontend only; choose the explicit fictional demo from the unavailable-account screen. For member sign-in and API development, run `npm run build` followed by `npm run dev:worker` to serve the app and Worker together. The local Worker has no live GymMaster secret by default. `npm test` runs attendance and demo storage tests. `npm run build` checks TypeScript and builds the production PWA to `dist`. `npm run preview` serves that build. PWA service workers are generated for production builds; use HTTPS when deployed. The existing Cloudflare Worker deploys the `dist` assets and `worker/index.ts` using `wrangler.jsonc`; see `DEPLOYMENT.md` for build/deploy commands and runtime secret setup. A static-only upload to Pages can preview the demo but does not include the backend. Hash navigation allows static hosting without server routes.

## Member accounts

The default experience checks the encrypted GymMaster session and shows member sign-in when needed. Successful login opens a personal Home dashboard; account details and sign-out are available through the avatar. Home and Progress use only the authenticated profile and daily visits, never the demo repository. A failed attendance request leaves real profile totals visible and weekly counts/streaks unavailable. GymMaster support confirmed the prior HTTP 400 was caused by undocumented required `startdate` and `enddate` query fields. Requests include NZ ISO calendar dates, starting with the current and previous 51 weeks. If the confirmed streak reaches that boundary, the server fetches earlier consecutive 52-week windows until the streak ends or history cannot be confirmed. The user has confirmed live attendance now loads; failures never produce fabricated results.

Attendance uses Monday weeks in Pacific/Auckland. The Control Room sets a club-wide weekly training-days target (1–7, default 3). The goal counts distinct NZ dates with a confirmed visit or check-in, so repeat visits on one day count once. Missing dates remain unknown; partial counts show a lower bound. Streaks count consecutive weeks with a confirmed visit, allowing an unfinished current week to preserve the previous week’s streak. The day view shows the current and previous two weeks. The server calculates the current streak using the progressively fetched history without sending extra daily records to the browser; a plus sign marks a lower bound when missing dates or limited history prevent an exact count. Longest/all-time streaks are unavailable. Daily counts cannot supply check-in times; a separate authenticated webhook-record endpoint now provides newly captured NZ arrival times.

Profile and attendance stay in React memory, with no browser storage persistence. Session expiry, sign-out, account changes and refresh failures remove private state. Visibility changes and cross-tab notifications trigger server session revalidation; notification messages contain no identity or credentials. Reload restores only through a valid server cookie. Session lifetimes follow the remembered-session rules below. Signed-in training logs use private account storage; real accounts never read demo exercise records.

## Try the demo

Choose **Explore the fictional demo** from sign-in. Use **Back to member sign-in** to leave it. Home shows Sarah's attendance by default, with a smaller greeting and a single compact row containing the weekly completion ring, streak and next-milestone cards. Club sign-ins sit below that row. Select This week, Last week or 2 weeks ago, then tap a day to see every recorded check-in time and its reference in Pacific/Auckland time. This currently uses labelled demo attendance records; These demo check-in times are unrelated to the live member account. Check-in detail and summary totals share the same filtering and deduplication rules. The member selector at the bottom switches between 12 fictional members. Progress uses the same event data and calculations. Staff demo (sidebar, or the top-right dashboard icon on mobile) provides search, a member goal editor and a member dashboard shortcut. Save a target from 1–7 visits; the app updates immediately and remembers it in this browser using localStorage. Reload to confirm persistence. Browser storage failures show an error; load failures offer a reset which removes only saved demo targets. No sign-in or access restriction is implemented: staff mode is openly accessible and clearly marked as a demo.

Open **Skills Library** using the Home button. Skills has selectable Box, Lift and Sweat categories for trainer technique and how-to videos. Each category filters the shared video list in `src/data/skills.ts`; the list is empty until trainer-approved videos are added. Video cards support playback and optional English captions. Videos and thumbnails are managed in the Control Room. Connect replaces the previous sample Messages page for signed-in members. The header and sidebar use the supplied transparent HIIT Co. logo in `public/hiit-co-logo.png`, framed to its visible artwork without changing the original image. Logo links return to Home. The saved app name is **HIIT Co. Hub** on Android and iPhone. The supplied app logo is retained unchanged in `src/assets/hiit-co-app-logo.png` and rendered onto white square icons for Android (192/512), iPhone (180), and a separately padded Android maskable icon. Existing home-screen installations may retain their previous name/icon until removed and added again after deployment. Home-screen installation uses the supported browser prompt, with manual iPhone/Android instructions as a fallback. The app shell is available offline after an initial production visit and successful service-worker installation; offline data is fictional only. Fresh demo histories are generated relative to the current NZ week, so they remain useful over time.

## Home workout slate

The fictional demo’s paired-day **This week’s workout** slate uses `src/data/workoutPlan.ts`; the signed-in version uses the published builder feed described below. The three day buttons are Mon/Thurs, Tues/Fri and Wed/Sat, each showing both dates in the current NZ Monday–Sunday week. Each pair uses a single shared station plan so repeated workouts stay identical. Opening a pair shows three stations side by side in a horizontal scroll-snap carousel: 1–3, then 4–6, then 7–9. Each station is a three-minute round. Members can swipe, use previous/next arrows, choose a group, or focus the carousel and use keyboard left/right arrows. Switching pairs resets to Stations 1–3. Each station has its own exercises and instructions. Trackable exercise names link to the matching Log detail through routes such as `#log/back-squat`; these links also survive reloads. Non-trackable movements remain plain text. These are explicitly labelled sample station workouts, not the gym’s published programme. Published plans for signed-in members are managed in the separate Workout Builder. Upcoming club events appear above the Skills Library button.

## Training log

The **Log** pencil tab opens an exercise list. Choose a preset such as Back squat, or add a custom exercise. Record a workout date and up to 50 sets, each with reps and total weight in kilograms (including the bar). Dates cannot be in the future. Zero kilograms represents bodyweight-only work: the volume metric counts added load only. Entries begin empty; no training results are invented.

Opening an exercise shows its heaviest recorded set, latest session volume, weight and volume charts, and dated session history. Chart **Weight** means the heaviest set in each session; **Volume** means the sum of reps × kg across all that session's sets. Charts show the latest 12 sessions, ordered by workout date and then creation time, with points spaced by session. Multiple sessions on the same day are retained separately. Changes compare the earliest and latest saved session, not personal bests. Full recorded sets remain in history. Sessions can be edited and deleted with confirmation; the charts recalculate immediately.

`src/domain/training.ts` defines and tests validation and calculation rules. `src/data/training.ts` handles versioned browser localStorage per demo member. Custom exercises, sessions and corrections survive reloads on the same browser; they do not sync to other devices. Demo member separation is not authentication or secure access control. Storage errors leave existing history untouched and retain unsaved form input. Unreadable data is not silently reset. Signed-in members use the separate encrypted account backend described below; demo records are never automatically imported.

## Club events

The Events tab opens with the upcoming club-events list. The month calendar has been removed. Selecting an event ID shows its details and Going/Maybe/Can’t attend choices; Google Calendar and Apple `.ics` links appear after a response is saved. Separate events on the same date remain separate choices. Home links and reminder actions open the exact event using `#events/<id>`.

`src/data/events.ts` currently generates four explicitly labelled fictional events relative to the current NZ date. These are not actual club events, and staff event editing/RSVP is not implemented. Replace the mock source with approved club events through a repository when real content management is added. `src/domain/events.ts` contains tested month and upcoming-event calculations.

## Organisation

- `src/domain/models.ts`: internal member, membership, visit and repository contracts.
- `src/domain/attendance.ts`: shared, independently tested attendance, dates, streaks, milestones and check-in records. Internal attendance events may carry a source and reference; future verified GymMaster records can use these fields without exposing vendor credentials.
- `src/data/mock.ts`: deterministic fictional histories and browser-persisted target overrides.
- `src/integrations/`: future backend GymMaster contract and Supabase security notes. No API requests or credentials.
- `src/App.tsx`: application state, navigation and install help.
- `src/pages/`: individual member and staff screens. `src/components/`: shared cards, branding and dialog keyboard handling.
- `src/styles.css`: responsive white brand system with black/grey text and blue attendance accents, using Tailwind's Vite integration and custom component styles.
- `public/`: app icons. `vite.config.ts`: public app-shell caching and install manifest.

## Attendance rules

Weeks run Monday–Sunday in Pacific/Auckland, including NZ daylight saving. A workout is a distinct attendance event, not an app login. Duplicate event IDs, invalid dates, future events and other members' visits are excluded. Multiple legitimate visits on one day count individually, with a single calendar indicator. A streak counts consecutive weeks with at least one visit; an empty current week does not break the preceding streak until that week has ended. Longest streak is shown only when history is complete. Milestones are 50, 75, 100, 150, 200, then every 100 visits. Goal percentages can exceed 100%; the circular indicator fills to 100%. The six-week chart's target line represents the current target, not reconstructed historical targets.

## Backend and GymMaster member connection

`worker/index.ts` serves the static app and uncached JSON routes under `/api`. `GET /api/health` returns only `{"status":"ok"}`. The default sign-in screen accepts an authorised member’s GymMaster email/password using the runtime `GYMMASTER_API_KEY` **Secret**. Worker code validates the documented login response and stores only an encrypted, HttpOnly/Secure session cookie. Passwords are not persisted or logged; the raw token and key are not returned to browser JavaScript. Same-origin checks, bounded request/response bodies and a Cloudflare rate-limit binding protect the login route. The connection expires according to the provider's expiry, capped at one hour, and can be disconnected.

The member Home and Progress screens use `GET /api/gymmaster/profile` and `GET /api/gymmaster/visits`. Profile returns first name, surname and total visits only after matching the provider member ID to the encrypted session. Attendance returns documented daily counts for three weeks, without inferring timestamps or filling missing days with zero. The user has confirmed deployed sign-in and profile totals; the missing date parameters behind the daily-attendance HTTP 400 are now supplied, pending live verification. Automated backend and browser checks use fake credentials and mocked responses. Other unimplemented GymMaster routes remain 501; unknown API routes return 404. Staff previews expose fictional data only. Never supply credentials or keys in chat. See `DEPLOYMENT.md`.

## Remaining production work

The authenticated GymMaster session and read-only member profile are implemented. Cloud-saved training logs are now implemented. Saved member targets and staff authorisation remain pending. Do not migrate local demo records into a real account automatically. Verify historical attendance coverage and confirm deployed daily attendance after adding the support-confirmed date parameters before relying on weekly statistics. Add approved club content, recovery/support flows and operational monitoring, and test install/update/offline behaviour on physical iOS and Android devices. Do not cache private API responses or expose provider keys in the browser.

## Check-in webhook preparation

A token-authenticated webhook receiver and private encrypted SQLite Durable Object inbox are implemented at `/api/gymmaster/webhooks/checkin`. Configure the same private Secret Token in GymMaster and the runtime `GYMMASTER_WEBHOOK_TOKEN` secret; the deployment creates the inbox binding. Authentication, duplicate protection, test/live separation and 30-day staging retention are implemented. The observed `member_checkin` payload is mapped only when `access` is `granted`, it has a valid member/visit ID and NZ local `payload.timestamp`, and neither test flag is true. The user confirmed these wall times are NZ time. Each member can read only their own recent times through the authenticated session. Webhooks do not change daily counts or fabricate historical visit times. See `DEPLOYMENT.md` for setup and testing.

## Member arrival times

Tapping an attendance day on Home or Progress shows real arrival times, door names and GymMaster visit references from non-test granted check-in webhooks. Timezone-less `payload.timestamp` is preserved as a Pacific/Auckland wall time, as confirmed by the user, rather than replaced by the webhook envelope/delivery timestamp or shifted by another 12/13 hours. Counts and streaks remain sourced from the daily API, so webhook receipt cannot inflate them. A received timestamp can mark a day even before the daily count updates.

`GET /api/gymmaster/checkins` derives the identity from the encrypted session cookie. It queries a secret-HMAC member index in the existing private SQLite Durable Object, decrypts records using member-bound authenticated encryption and returns only ID/date/local time/door for the current and previous two NZ weeks. Raw member IDs/names are not returned. Tests, denied attempts, malformed and unknown event types are not mapped. Duplicate event/visit IDs do not duplicate arrivals. Profile, counts and arrival-time failures are handled separately; sign-out/account changes clear times from memory.

Retained authenticated staging events are automatically reprocessed in batches of 50, excluding tests and denied attempts. Explicit UTC/offset timestamps are converted to NZ local time; timezone-less values remain NZ wall times. Visits without a delivered webhook still have no arrival time. Arrival records expire after 30 days, and history in the day view remains three weeks. No new Cloudflare binding or secret is required. Changing the webhook token changes the encrypted-record key and member index, so migrate retained records first if continuity is required.


Member home now places the unboxed total visit count beside the greeting. Its button reveals weekly goal, streak and milestone cards; the default view leads with the expanded workout plan for today's NZ weekday. Mon/Thurs, Tues/Fri and Wed/Sat repeat; Sunday opens the latest Wed/Sat plan. Workout selectors are compact and the three-station carousel remains available.

The login form offers an unchecked “Keep me logged in” checkbox. Without opt-in, the encrypted HttpOnly cookie has no Max-Age and the server session lasts at most one hour. With opt-in, the cookie persists for the shorter of GymMaster's returned token lifetime and seven days. This cannot extend an expired GymMaster token or silently renew it: typical one-hour provider tokens still require sign-in after an hour. No passwords or tokens are stored in browser storage. Existing cookies remain readable; sign-out clears the cookie in both modes. Validation covers opt-in type checking, provider expiry, retention bounds and cookie restoration. Mocked browser checks cover checkbox submission, dropdown toggling, workout priority and NZ day defaults at phone and desktop widths.


## Published builder workouts and account logs

The signed-in Home now reads the workout builder's public, read-only `/api/workouts/current?date=YYYY-MM-DD` feed through authenticated `/api/gymmaster/workouts`. It uses a fixed upstream host without forwarding member credentials. The current NZ week's three day pairs are requested independently; only the builder's approved published content is shown. Draft/missing workouts and conflicting schedules have distinct messages and never fall back to demo plans. Station text preserves line breaks, CHOW labels and the three-station carousel. The separate fictional demo still uses sample plans.

In the builder, set the block dates, choose the program week, save changes, then **Publish week**. Members reopen Home or refresh attendance to load the latest published plan. Editing approved content makes that plan unavailable until republished, according to the builder's existing feed rules. Sunday displays the latest Wed/Sat pair. No builder source changes are required.

Known unambiguous exercise names link directly to their account log. Stations 2, 3, 7 and 8 link recognised exercise names inline; stations 1, 4, 5, 6 and 9 have no logging links. Members can also use Log to add custom exercises; variants are not automatically merged into unrelated lift histories. Reps, sets, kg, session dates, weight/volume charts and edit/delete are available to signed-in members.

Account logs use authenticated `GET/POST /api/gymmaster/training` and the private SQLite Durable Object `MemberTrainingStore`. The `MEMBER_TRAINING_LOGS` binding/migration is provisioned by normal Wrangler deployment. Identity comes only from the encrypted session; stored indexes are HMAC-derived and log contents AES-GCM encrypted with member-bound associated data using the runtime API key. Rotating that key changes indexes/encryption keys: migrate account logs before rotation to preserve access. No credentials, records or member identifiers are added to browser storage or logs. Revision checks reject stale writes rather than silently overwrite another device's changes. Existing demo localStorage is never used for an authenticated account. Logs are bounded to 200 exercises, 1,000 sessions and 50 sets per session.


The production app now reaches the builder through Cloudflare service binding `WORKOUT_BUILDER` (service `hiit-co-workout-builder`), preserving the fixed read-only endpoint. Public HTTPS remains a fallback for local configurations without the binding. Only a dated JSON `No published workout for this date` response is treated as unpublished; edge/router HTML or unrelated 404s are connection errors. The UI shows the requested week/date pair and safe connection code, so a routing failure cannot masquerade as an unpublished plan. Logs contain fixed `WORKOUT-*` stages and dates, without credentials or workout text. The user confirmed the live public builder feed returns the nine-station Strength Week 1 plan for 26 October 2026. The direct service link was verified locally with two real Workers, but the deployed app still requires confirmation after rollout.


Inline workout logging preserves the published instructions and links only the exercise-name spans, including common builder abbreviations such as DB Box Step ups and SA Row. A shared movement catalog supplies stable IDs across changes in reps, day labels and text case; equipment variants keep separate histories. The selected exercise form opens directly, preparing a new exercise in memory only when needed and persisting it with the first saved session. Existing matching custom names reuse their IDs/history. The generic Log weights links and visible round-duration labels have been removed. Stations 2 and 7 also link exercises outside the catalog. Published workouts use separate lines, semicolons, or spaced slashes and plus signs to identify individual movements.


## Personal CHOW scores

A CHOW badge in a published station is now a button opening the member's score form. New entries use sets only. The compact form has a station selector, last/best sets and one score field; dates, instructions and history are expandable. The form shows personal bests for the same challenge/unit, saved attempt history, and edit/delete controls. A failed save retains the entry. **Log → CHOW scores** opens earlier challenge histories. Ordinary exercise logging restrictions remain unchanged; CHOW scoring can be opened wherever the builder flags a challenge, including Station 1. The member workout removes the Club plan badge and Published by your coaches note; fictional demo labels remain.

Older weekly challenge IDs remain readable. New block-scoped challenge identity hashes the block, block start, station and original instructions, excluding the current program week and publication time. Repeated weeks share that block challenge. Republish unchanged content retains scores; changed instructions or a new week create a distinct challenge. Historical instruction snapshots stay with the saved attempts. Bests never compare different units, challenges or members. This implements private member records and personal bests, without a shared leaderboard.

`GET/POST /api/gymmaster/chow` reuses session authorization, origin checks, rate limiting, member-HMAC routing and encrypted account storage. CHOW data has separate revision checks, a separate `chow_log` table and separate authenticated-encryption context from exercise logs. Existing Durable Objects create the new table automatically; no new binding/secret is required. Logs are bounded to 100 challenges and 1,000 scores, subject to the existing request body limit. API-key rotation requires migrating retained CHOW records as with exercise logs. Browser storage never holds private scores or passwords.


## Block CHOWs and the Progress page

The builder's published feed includes `blockBeginning` and nine `blockChows` entries. These are the CHOW definitions approved with the published block snapshot; the app preloads them together, independently of the workout day currently open. The station selector always lists 1–9; a station without a configured CHOW is labelled not set yet and cannot accept an invented score. New block-scoped scores retain the same identity across program weeks, so last/best sets remain visible on repeat attempts. Changed instructions create a distinct challenge. New or edited scores must use sets; existing scores in earlier units remain readable and may be retained or deleted, but are never silently converted.

Progress now contains **Strength Metrics** and **Trophy Room** instead of duplicating Home attendance. Strength Metrics reads the member's recorded exercise sessions, with an exercise selector, heaviest set, weight change, latest volume, weight/volume charts and recent sessions. Empty accounts are invited to begin logging; no training results are generated. Trophy Room is the prepared digital sticker space. `src/data/stickers.ts` is empty pending actual club artwork, so no stickers or earned awards are fabricated. Per the user's instruction, staff access and backend unlocking are deferred; no staff allowlist, grant API or new trophy storage is enabled.

### Connect

The last navigation tab is **Connect** (`#connect`; old `#messages` links redirect). Every member starts Private. Members become discoverable only after enabling **Make my profile public**. Discovery shares names only with signed-in members, never GymMaster IDs, emails, visits or strength data. Private members may initiate a request to a public member. Pending requests can be accepted, declined or cancelled; only the recipient can accept. Accepted connections can message even after either member returns to Private. Disconnecting or blocking removes the relationship and stored conversation for both members. Blocking prevents discovery, new requests, sends and history access in both directions; unblocking restores none of these automatically.

`/api/gymmaster/connect` derives the actor from the encrypted GymMaster cookie, rejects cross-site reads and foreign-origin writes, validates bounded text bodies and never accepts caller-supplied member identity. The existing private ControlStore binding persists profiles (default `public=0`), relationships, blocks and messages in indexed SQLite tables; no new binding or secret is required. Connect IDs use a separate HMAC namespace. Names and message text are encrypted with purpose/pair-bound AAD; they are not end-to-end encrypted. All messaging checks and relationship changes execute together in the private store. Text messages are limited to 2,000 characters, recent histories return 50 messages with cursor pagination, and retry IDs prevent duplicate sends. Per-member limits cover reads (90/minute), requests (5/minute) and other writes (30/minute).

Connect polls the directory/requests every 15 seconds and the open conversation every 10 seconds while visible. It refreshes on returning to the app. Media attachments are not included. Existing members need to open Connect and opt in before appearing in discovery. Run `npm run test:connect` for real Worker/SQLite tests of privacy, consent, isolation, persistence, blocking, pagination and rate limits. The fictional demo does not send real requests or messages.

Connect now uses a compact single panel with the Public/Private switch beside its title. Conversations replace the connection list in that panel; Back returns to the list. **New group** creates a named group with 2–19 selected accepted connections, plus its creator (20 total). Each invitee must join before reading or sending messages; pending invitees’ names stay hidden from other invitees until they join. Joined members can see the earlier group history. Only members can read the group, and only its creator can close it. Members can decline or leave; leaving immediately revokes their access, while closing removes the group and its stored messages for everyone. Members can belong to at most 50 groups/invitations. Group names and messages use separate encryption purposes, and group operations recheck membership inside the private store. Groups and messages persist using the existing ControlStore binding with automatic table creation. Blocking leaves all groups shared with that person, closing shared groups created by the blocker; this is stated in the confirmation. Direct disconnection alone does not end a separately accepted group membership. Group invitations require accepted connections with the creator, and blocked pairs cannot be placed together in a new group.

Members can tap the top-right avatar to edit their Connect display name and profile photo, with an account-details link retained in the editor. Default Connect names are first name plus last initial (e.g. `Emma H.`), including existing profiles that stored full names before this feature. Custom names are trimmed, limited to 40 characters, rendered as text and stored separately from GymMaster account information. Resetting the name restores the current GymMaster-derived default; name changes survive later profile refreshes and privacy changes.

Photos are optional. The browser crops the chosen image to a centred 512px square, strips source metadata by re-encoding to JPEG, and sends up to 256 KiB to the authenticated API; source JPG/PNG/WebP files may be up to 15 MB. Photo bytes and custom names are encrypted with separate member-scoped purposes in `connect_custom_profiles`. Avatar URLs require a valid member session and return `Cache-Control: no-store, private`; every photo read rechecks current Public visibility and bilateral blocks. Owners may always preview their own photo. Private photos are not returned in discovery, connection or group metadata and cannot be fetched by other members, even accepted connections using an older photo URL. Uploading or editing a profile never changes its Public/Private setting. Removing a photo revokes the URL and restores initials. No new binding or secret is needed. `npm run test:connect` covers save/reset/remove, persistence, default names, visibility changes, direct URL denial, blocks and invalid uploads.

### Home event reminders

Unanswered upcoming club events from the Control Room appear as a notification-style card above the Home workouts. **Respond to event** opens that specific event in Events. Horizontal swipes of at least 80px dismiss the reminder; a labelled dismiss button provides a keyboard/tap alternative. Vertical scrolling does not dismiss. One reminder is shown at a time with a pending count; responding or dismissing advances to the next. Answered events stop prompting. Events remain in the Events list even when their Home reminder is dismissed.

Dismissals are stored per authenticated member/event in the existing private ControlStore, not browser-local storage. `/api/gymmaster/event-dismiss` accepts only an event ID, derives the member from their cookie, checks same-origin writes and requires an existing event. It never writes an RSVP and never exposes another member’s dismissals or includes them in the public Control Room event feed. Deleting an event clears its dismissals. Editing an existing event does not re-prompt a member who dismissed that same event ID. Existing unanswered events can prompt on rollout; no fabricated “new” timestamps are shown. New saved events arrive through the shared club feed (30-second polling while visible and refresh on returning to the app). These are in-app Home reminders, not background push notifications. The event-response runtime test also verifies dismissal isolation, validation, restart persistence and deletion cleanup.

### Message notifications and unread indicators

New direct and joined-group messages are counted per member/conversation using persisted read cursors. Opening Connect’s list or polling history does not clear a badge: the conversation must render in a visible app tab, then acknowledge the highest received sequence. A read cursor can never advance beyond the thread’s current last message or move backwards. The Home banner appears before workouts and opens the specific conversation (or Connect’s list if several conversations are unread). A blue dot marks Connect in desktop/mobile navigation and unread rows. Read state survives app restarts, clears on reading, and refreshes across tabs; sign-out/session changes remove private UI state. Visible apps poll counts every 15 seconds and refresh on service-worker messages, focus and read acknowledgements.

Members opt in from **Connect → Enable message notifications → Allow**. On iPhone/iPad, use iOS/iPadOS 16.4+ and open the installed Home Screen app before enabling. Other supporting browsers use the regular site or installed app. Apply **Update app** first; a service-worker handshake prevents subscribing while an older worker without the push handler is active. Permission denial produces browser/device-settings guidance; unsupported browsers retain the in-app unread banner and dot. Turning notifications off unsubscribes the device without changing profile visibility or message read state.

The existing ControlStore generates a P-256 VAPID key pair on first enable and persists it encrypted with the existing server key; **no new dashboard variable, secret or binding is required**. Subscription endpoints/keys are encrypted separately, validated against known HTTPS browser push services (Google, Mozilla, Apple and Windows), and capped at five devices per member. Message persistence atomically queues recipients in an outbox; Durable Object alarms deliver RFC 8291/RFC 8292 Web Push through `@block65/webcrypto-web-push`. Delivery rechecks membership, unread state and endpoint account ownership, retries temporary failures up to five attempts, and removes expired 404/410 subscriptions. Duplicate message retries do not queue duplicate pushes; group invites and the sender are excluded. Native lock-screen notifications use generic text only (no sender name or message content), coalesce under one Connect tag, and open the app’s Connect page. A current local subscription reattaches to the signed-in member on login; explicit logout revokes the HttpOnly-bound device record and unsubscribes locally. Signing out one device does not revoke the member’s other devices. A push can still open the sign-in screen if the GymMaster session has expired.

`npm run test:notifications` uses the real Worker, SQLite and Durable Object alarms with a mocked browser push service. It verifies native Web Push ciphertext by decrypting it with a generated subscriber key, verifies the VAPID signature, checks generic content, account transfer and logout revocation, group fanout, already-read skipping, expired-subscription removal, and service-worker notification-click handling. Real phone delivery still depends on browser permission, installation/platform support, device settings and network availability; the development environment does not contact live browser push services.

### Sticker categories

Trophy Room has **All**, **Milestones** and **Events** filters, with All selected each time it opens. Each filtered view retains unlocked-first ordering, with unlocked and locked stickers alphabetised separately. The collected count reflects the selected category. The Control Room’s Stickers collection has the same filters, plus a Milestone/Event selector on the upload form and on every existing sticker. Category-only updates preserve artwork, sticker IDs, upload dates and existing member awards. Legacy stickers without a saved category are treated as Milestones until staff classify them; no category is guessed from the sticker name. Metadata remains encrypted and category writes use the existing protected Control Room access rules. Run `npm run test:sticker-categories` for creation/defaults, reclassification, award/artwork preservation, access checks and persistence coverage.

### Sticker recipient counts

Each Trophy Room sticker shows its current distinct-recipient total from Control Room unlocks. Unlocked examples say “You’re one of 32 members who have unlocked this achievement”; locked examples say “Join 32 members who have already unlocked this achievement.” A sole recipient is shown as the only member, and a locked zero-recipient achievement invites the viewer to be the first. The total includes the viewer when unlocked, counts each member once, and falls when an award is revoked. It does not infer grants from GymMaster attendance or count historical toggle/audit entries. Only aggregate counts are returned, never other recipients’ names or IDs. The Control Room sticker collection also displays the total.

Counts and the viewing member’s unlock state are read together in a private SQLite transaction before decryption, so a concurrent grant/revoke cannot produce contradictory labels. The awards-by-sticker index supports aggregation. Existing category filters and unlocked-first alphabetical ordering remain intact; the current 15-second Trophy Room refresh picks up changes. The sticker runtime test covers multiple recipients, repeat grants, revocation, zero totals, preservation across category edits and aggregate privacy.

### Personal goals and habits

Progress has Strength Metrics, Goals and Trophy Room tabs. Goals starts empty;
use the bottom-right plus to add a title, target date and up to five optional
habits. Each habit has its own Monday–Sunday schedule. Daily check-offs and
history use Pacific/Auckland dates; future and unscheduled days cannot be
checked. Goals can be edited or deleted, and editing a schedule preserves past
check-offs. Personal goals are separate from weekly attendance targets.

`/api/gymmaster/goals` uses the authenticated member's existing encrypted training
Durable Object, a separate goals table/encryption context and optimistic revisions.
No extra Cloudflare binding or secret is required. Goals are not copied to the
Control Room metrics feed. Run `node scripts/check-personal-goals.cjs` to verify
SQLite persistence, account isolation, check-off changes and revision conflicts.

Home shows today's scheduled goal habits above expandable weekly workouts,
compact attendance week buttons, then Skills Library. Habits and workouts start
open; attendance starts closed. Home check-offs use the same encrypted goals log
and revision checks as Progress → Goals. Only habits scheduled for the current
New Zealand day appear, and the feed refreshes on focus/every 30 seconds while
visible. Home no longer includes club event prompts or the bottom events list;
events remain available in the Events tab.

Home workouts start collapsed, while today's habits remain open. Completed
habit titles animate a strike-through and become smaller/muted (reduced-motion
preferences disable the transition). Log supports category filters, search and
ten exercises at a time. Category tags are saved with each exercise; untagged
legacy movements use name-based suggestions and can be recategorised in their
exercise details. Changing a category does not alter session history.

The Goals announcement now uses a versioned campaign ID, so the November update
appears for every account regardless of existing goals or previous dismissals.
Dismissal saves `dismissedGoalsUpdate` in the encrypted goals log and is retained
by subsequent goal/habit edits. Increment `GOALS_ANNOUNCEMENT` only for a deliberate
new announcement. Exercise category selection is a horizontal row of small buttons
(All by default, General conditioning, Upper body, Lower body, Other).
