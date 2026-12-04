# Successful Future LMS

Online preparation platform for Pakistan Army / Navy / PAF / ISSB tests.
Built with Next.js 14 (App Router), Tailwind CSS and Lucide icons; deploys to Cloudflare Pages (D1 + R2).

Brand name and phone number are set. **Still placeholders:** domain (`successfulfuture.example`), support email,
payment accounts and the demo admin login - all in `src/lib/constants.ts`.

## 1. Change brand values (optional, one command, re-runnable)

```bash
node scripts/rebrand.mjs --domain successfulfuture.pk --email info@successfulfuture.pk \
  --primary "#1E3A8A" --accent "#F97316"
```

Other flags: `--name --short --phone --logo "Primary|Accent|Tagline" --prefix`. Payment accounts are edited by hand
in `src/lib/constants.ts`. Colours live only in `tailwind.config.ts` (tokens `brand-*`, `accent-*`) and `src/app/globals.css`.

## 2. Copy the question-bank media (not included)

Non-verbal questions use images and videos that are not in this package. Copy these two folders
from the previous project into this one:

```
public/images/non-verbal   ->  public/images/non-verbal
public/videos              ->  public/videos
```

Course covers are generated gradients, so no course images are needed.
Add your own verified results in `src/lib/success-stories-data.ts`.

## 3. Run

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build check
npm run deploy       # Cloudflare Pages (needs wrangler login + D1/R2 bindings)
```

## 3b. Student attendance

Admin panel -> **Attendance**: pick a course and a date, mark Present / Absent / Late / Leave per student (with an
optional admin-only note and a WhatsApp button for absentees). **Monthly Report** shows the student x day grid with
percentages, a configurable minimum (default 75%), CSV export and a branded print/PDF page. Students see their own
percentage and a month calendar on `/portal/dashboard`. Rule: % = (Present + Late) / (Present + Late + Absent);
approved leave is excused.

## 4. Before going live (important)

Authentication, enrolment and the paywall are **client-side demo logic** (browser `localStorage`):

- anyone can sign in as a student with any roll number / email, and enrolled courses are stored in the browser;
- the admin login uses `DEMO_ADMIN_LOGIN` in `src/lib/constants.ts` - change it, and replace it with real
  server-side auth (D1 users table with hashed passwords + httpOnly session cookies);
- enforce "Lecture 2+" access on the server (see `docs/schema.sql` -> `enrollments`) and serve paid videos from
  private R2 URLs;
- set `NEXT_PUBLIC_DEMO_MODE=false` to hide the 1-click demo login button.

- admin settings (module videos/limits, brand/PDF settings, payment accounts) and **student attendance** are also
  stored in the browser for now; move them to D1 (`docs/schema.sql` already has the `attendance` table).

`docs/schema.sql` is the D1 (SQLite) schema with all 41 course records.
