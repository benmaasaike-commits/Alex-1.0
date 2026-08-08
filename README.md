# SPOOK Archive

Here is a highly detailed, production-ready system prompt you can use to build or generate your website specification:

Website Specification Prompt: The "SPOOK" Anthology Platform

1. Project Overview & Core Concept

Create a web application designed as a 1:1 digital translation of the horror anthology book "SPOOK: FIFTY-FOUR DOCUMENTS OF THE UNEXPLAINED". The website must mirror the exact layout, structure, and experiential feeling of reading through a compiled folder of found footage, legal ledgers, historical dispatches, and case files.

2. Architecture & Page Mapping

Exact PDF Mirroring: The website must feature a strict page-for-page replication mechanism. Every single page of the physical PDF must correspond to a unique, dedicated web route or view state (e.g., /story/01/page/5).

Dynamic Formats: Because "Every story is a different document," the frontend UI must dynamically morph its typography, styling, margins, and paper textures based on the active page:

Type A (Archival Files): Rusted iron soils, typewriter fonts, stamped "CONFIDENTIAL" textures, and blurred edge effects.

Type B (Transcripts/Messages): Monospaced text mimicking raw school ledger layouts or hand-to-hand passed anonymous accounts.

Type C (Official Reports): Fixed-grid layouts with official header metadata blocks (e.g., OB/No., DATE, LOCATION).

3. Core Feature Requirements

A. Highlight-to-Share Engine (Social Media & Spotify Integration)

Text Block Selection: Implement a custom text-selection menu overlay. When a user highlights a sentence or paragraph, a context menu appears with options to share.

Social Media Snippets: Allow users to export selected text blocks directly into beautifully formatted, auto-generated image cards (matching the story's visual theme) for X (Twitter), Instagram Stories, or TikTok text overlays.

Spotify Share Integration:

Enable users to anchor a specific highlighted quote to a shared Spotify link or playlist caption.

Generate a "Spotify Canvas" template where the highlighted words are superimposed onto a dark, looping video or aesthetic static backdrop matching the audio track's vibe.

B. Authentication & Security

Email + OTP Workflow: A passwordless authentication system to maintain a clean, frictionless user experience.

User enters their email address.

The backend triggers a secure, time-sensitive 6-digit One-Time Password (OTP) via email.

User enters the code on the site to authenticate their session.

Session State: Keep track of the user's current reading position so they return to the exact page they last visited.

4. UI/UX & Design Directives

The Aesthetic of "The Unexplained": The interface should feel cold, tactile, and haunting. Use true blacks, muted gold accents, dried-blood red hints, and weathered paper background matrices.

Immersive Micro-interactions:

Include subtle viewport temperature dropping animations, camera flash flicker transitions when turning pages, and faint text-fade effects when scrolling into dark spaces.

No standard modern scrollbars or generic loading bars; everything must be styled to look like old microfilm or analog filing systems.

5. Technical Stack Suggestions

Frontend: Next.js (React) or Vue.js for seamless routing, paired with Tailwind CSS for rapid architectural styling and custom fonts.

Backend & Auth: Node.js (Express) or Supabase/Firebase for managing OTP workflows and tracking reading states per authenticated user profile.

Sharing Tooling: HTML2Canvas or a server-side canvas generation API to build the dynamically generated text-snippet cards for social exports.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/61bbf7db-bead-4a30-b637-28c1c5e76bc2).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
