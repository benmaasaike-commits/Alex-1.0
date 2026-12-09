# Publish-ready invites, OTP protection, and social cards

## Outcome

- A protected admin workspace for reader emails and single-use invite codes.
- Readers receive and enter a real six-digit email OTP; no magic-link step.
- OTP sends are protected by a 60-second resend cooldown, 5 sends per email per hour, and 20 sends per privacy-preserving network fingerprint per hour.
- SPOOK and Under Blue Skies share images keep a compact Spotify-style composition, never overflow, include the correct pre-order destination on-card, and have restrained book-specific motion.

## Reader sign-in flow

1. A returning approved reader enters their email and requests a six-digit OTP.
2. A new reader enters their email plus a single-use invite code.
3. The backend atomically redeems the code, adds that email to the approved list, applies cooldown/limit checks, and sends the OTP itself.
4. The screen shows a resend countdown and then verifies the six-digit OTP.
5. Errors remain non-enumerating: invalid emails/codes and unavailable invitations do not expose the reader list.

## Admin workspace

- Keep `/admin`, but move all reads and mutations behind authenticated server functions that verify the `admin` role on the server.
- Add two focused tabs:
  - **Readers:** search, add one, paste many, annotate, and revoke approved emails.
  - **Invite codes:** generate cryptographically random single-use codes, optionally label and expire them, copy a newly created code once, and view unused/redeemed/expired status.
- Store only a hash of each invite code; the readable code is returned only at creation time.
- Add an admin entry point for signed-in admins without exposing admin controls to readers.

## OTP abuse protection

- Add backend tables for invite-code state and OTP send attempts, with RLS enabled and service-only grants for sensitive rows.
- Add an atomic database operation for code redemption so one code cannot be claimed twice under concurrent requests.
- Move OTP sending out of the browser and into the guarded server action so callers cannot bypass the allow list, invite redemption, cooldown, or hourly limits.
- Hash the normalized network identifier before storage; retain only the minimum timing data needed for hourly enforcement and cleanup.
- Return a typed `retryAfterSeconds` response so the UI countdown matches backend enforcement.
- Configure the hosted auth email to render the six-digit token and verify the delivered message contains a code rather than a sign-in link.

## Share cards and exported images

- Extract the oversized share-card implementation into small preview, caption, and export components while preserving both books’ existing share actions.
- Use one shared quote-normalization function for DOM previews and server fallback rendering:
  - enforce a fixed character budget before render;
  - clamp to a fixed line count at word boundaries;
  - add an ellipsis only when content is actually removed;
  - reserve fixed regions for attribution, optional soundtrack, and pre-order text.
- Keep stable square-ish and 9:16 dimensions so titles, quotes, and links cannot resize or push the layout.
- Put a short on-card purchase callout and the correct book-specific Lulu/Selar destination from the existing store configuration into both browser exports and server fallback exports.
- Keep editable platform captions, but preserve attribution and purchase URLs when auto-trimming.

## Themed motion

- **SPOOK:** a slight evidence-card skew/settle on hover and a short press-down/flicker response.
- **Under Blue Skies:** a gentle lift with a tiny petal drift and soft press response.
- Apply motion only to interactive preview cards, keep it subtle, avoid layout shift, and disable it under reduced-motion preferences.

## Technical details

- Database migration: create invite-code and OTP-attempt tables, explicit grants, RLS, indexes, constraints, and atomic redemption/limit helpers.
- Server boundaries: thin `createServerFn` wrappers; runtime helpers live in server-only modules; admin functions require authenticated middleware and a server-side role check.
- Auth configuration: retain invite-only account creation, send OTP server-side, and use the token-based email template.
- UI: use existing design-system controls, semantic tokens, responsive fixed card ratios, accessible status/error text, and the existing book typography.
- Existing store destinations remain authoritative: SPOOK and Under Blue Skies continue using their configured Lulu and Selar links.

## Verification

- Confirm non-admin users cannot call any reader/code admin operation.
- Confirm a code can be redeemed exactly once and becomes tied to the submitted normalized email.
- Confirm approved returning readers do not need another invite code.
- Confirm resend is blocked for 60 seconds, the 5-per-email and 20-per-network hourly limits trigger, and the UI reports the correct retry time.
- Confirm an actual six-digit OTP arrives, verifies successfully, and no magic link is required.
- Export both formats for both books using short, maximum-length, long-word, and multi-line quotes; verify no overflow and correct on-card purchase links.
- Check hover, press, and reduced-motion behavior on desktop and mobile-sized layouts.
