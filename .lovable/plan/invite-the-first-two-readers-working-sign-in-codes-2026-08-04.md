# Invite the first two readers + working sign-in codes

## What you get

- `gmumbi522@gmail.com` and `benjaminwendo26@gmail.com` are on the invite list from the moment this runs, so they can request a code immediately.
- The first of them to sign in becomes the library owner (admin) and can manage the invite list at `/admin`.
- Requesting a code actually delivers a six-digit code by email, not a magic link.

## How sign-in will work

1. Reader opens the site, lands on the invitation screen.
2. Types their email. If it is not on the list, they see the polite "not invited yet" note and no email is sent.
3. If they are on the list, a six-digit code arrives in their inbox.
4. They enter the code and the library opens.

## Changes

**Database (one migration)**

- Insert the two emails into `allowed_emails` (safe to re-run; existing rows are left alone).

**Email delivery**

- Emails send from Lovable's default sender for now — nothing for you to set up. Delivery works today.
- The email OTP template is switched to show the code (`{{ .Token }}`) instead of a magic link, so the six-digit field on the sign-in screen matches what readers receive.
- The hourly auth-email limit is raised from the low default so a burst of invites doesn't hit a rate-limit error.

**Verification**

- Confirm the two emails appear in the invite list.
- Confirm the sign-in screen accepts the invited address and rejects a non-invited one.

## Later (optional, not part of this step)

Branded emails from your own domain (e.g. `notify@yourbook.com`) require a domain you own. Until then, codes still arrive — just from Lovable's default sender.
