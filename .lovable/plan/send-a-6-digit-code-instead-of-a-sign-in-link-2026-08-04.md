# Send a 6-digit code instead of a sign-in link

## What's happening now

The app's sign-in screen already asks for a 6-digit code, and the server already verifies codes rather than links. The problem is the email itself: the default backend email template only prints a clickable magic link, so readers never see the code they're supposed to type.

## The fix

Replace the default auth email with a branded template that shows the 6-digit code as the main content, with no sign-in link at all.

1. Check the project's email domain status. If no sending domain is set up yet, run through the email setup dialog first (this is required before custom auth emails can send).
2. Scaffold the custom auth email templates and the auth email webhook, so the backend hands off email rendering to the app.
3. Rewrite the sign-in email to display only the code:
   - Large, spaced, monospaced 6-digit code
   - Short line: "Enter this code on the sign-in screen. It expires in 1 hour."
   - Explicit note: we will never send you a sign-in link
   - No `ConfirmationURL`, no buttons, no clickable tokens anywhere in the sign-in email
4. Style all templates to match the library's look (dark, editorial type) while keeping the email body background white for client compatibility.
5. Keep the other required email types present (invite, recovery, email change, reauthentication) so no auth email silently fails; each uses the code-only style too.

## Verification

After it's live, request a code from the sign-in screen and confirm the received email contains a 6-digit code and no link.

## Technical notes

- Sign-in already calls `signInWithOtp` without `emailRedirectTo` and verifies with `supabase.auth.verifyOtp({ type: 'email', token })` — no change needed to that flow.
- Templates go in `src/lib/email-templates/`; the webhook route maps each auth action type to a subject + render function and uses `{{ .Token }}`-equivalent props rather than the confirmation URL.
- Existing per-email and per-network OTP rate limiting stays untouched.
