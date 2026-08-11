# Swatcham Beverages — plant digital layout

A browser tool for the PET water line at Swatcham Beverages. It holds the floor
plan, every machine in process order, the cameras watching them, the rodent
station layout, and the list of issues and features still to be done.

No build step, no framework. Plain HTML, CSS and JavaScript, deployed to GitHub
Pages by GitHub Actions, with a Postgres database behind it.

```
index.html              the page
css/styles.css          all styling
js/app.js               the app: floor plan, process line, cameras, to-do
js/db.js                storage layer (Supabase, or browser storage as fallback)
js/config.js            runtime config, rewritten by the deploy workflow
db/schema.sql           database tables, security policies and reporting views
.github/workflows/deploy.yml
```

---

## 1. Put it on GitHub

From the folder containing these files:

```bash
git init
git add .
git commit -m "Plant digital layout"
git branch -M main
git remote add origin https://github.com/<your-username>/swatcham-plant.git
git push -u origin main
```

Create the empty repository on github.com first (no README, no .gitignore —
this folder already has them).

## 2. Turn on Pages

Repository → **Settings** → **Pages** → under *Build and deployment*, set
**Source** to **GitHub Actions**. Nothing else to fill in.

Push to `main` and the workflow runs. Your site lands at
`https://<your-username>.github.io/swatcham-plant/`.

The workflow also runs on demand: **Actions** → *Deploy plant layout* → *Run workflow*.

## 3. Add the database

Without a database the app still works, but each person's changes stay in their
own browser. To share one live copy across the plant:

1. Create a free project at [supabase.com](https://supabase.com).
2. Before running `db/schema.sql`, decide how people get in — see the two
   options below — and edit the file accordingly.
3. Open **SQL Editor**, paste the (possibly edited) `db/schema.sql`, run it.
   That creates the tables, the security policies and four reporting views.
4. Go to **Project Settings → API** and copy the **Project URL** and the
   **anon public** key.
5. In GitHub: **Settings → Secrets and variables → Actions**
   - Tab *Variables* → **New repository variable**
     - `SUPABASE_URL` = your project URL
     - `REQUIRE_AUTH` = `true` or `false` (see below)
   - Tab *Secrets* → **New repository secret**
     - `SUPABASE_ANON_KEY` = your anon public key
6. Re-run the workflow (**Actions** → *Deploy plant layout* → *Run workflow*).

The first time it loads against an empty database it publishes the seeded
layout — 13 stages and 33 machines from the printed drawing — so everyone
starts from the same picture.

### Option A — per-person sign-in

Set `REQUIRE_AUTH` to `true`. Create the people who are allowed in: Supabase →
**Authentication → Users → Add user**, with an email and password each. Turn
off public sign-ups under *Authentication → Providers → Email*. The site asks
for sign-in before it reads or writes anything.

### Option B — one shared access token

No individual accounts; instead the whole team uses one shared token, entered
once per device. Set `REQUIRE_AUTH` to `false`, then before running
`schema.sql`:

1. Generate a long random string, e.g. `openssl rand -base64 18`.
2. In `db/schema.sql`, replace `REPLACE-WITH-YOUR-TOKEN` (inside
   `has_plant_access()`) with that string.
3. **Do not commit that edited file** if the repo is public — the token only
   belongs in the SQL editor and in whatever you hand out to your team (chat
   message, printed slip, etc). Keep your local copy of `schema.sql`
   unmodified/untracked, or revert the edit after running it.

The site then shows a one-time "Enter the plant access token" prompt per
device; once accepted it's remembered in that browser's local storage. This
is weaker than Option A (anyone with the token can act as anyone else) but
stronger than leaving the database wide open, since the token — unlike the
anon key — never ships in the deployed bundle.

### A note on keys

The anon key is visible in the browser; that is normal for Supabase. What
actually protects the data is row level security. Without Option A's sign-in
or Option B's token, `schema.sql`'s policies allow anyone with the anon key —
which is anyone who loads the page — to read and write everything.

---

## Running it locally

Open `index.html` in a browser and it works straight away, saving to that
browser. To test against the real database locally, fill in your project URL
and anon key in `js/config.js` — but do not commit those edits.

## Querying the plant data

Once the database is live, these views are ready in the SQL editor:

| View | Answers |
| --- | --- |
| `v_line_walk` | Every stage in order with its machines and camera count |
| `v_camera_gaps` | Stages with machines but no camera on them |
| `v_open_work` | Open issues and features, highest priority first |
| `v_shift_roster` | Who's rostered on each day and shift, by role |

## Using the app

- **Floor plan** — drag any pin to its real position, or use *Place on plan* and
  click the spot. Camera pins draw their field of view; *Rotate 45°* aims them.
- **Process line** — stages run borewell to dispatch. Add machines into a stage,
  insert new stages between two, reorder with the arrows.
- **Cameras** — attach each to a machine and write what it watches. That field
  is the inspection brief.
- **To-do** — issues, features, training and maintenance, each linked to a
  stage. A stage with no camera shows red here and on the process line.
- **Rodent layout** — the Pestmed station map. Tap stations during a walk to
  flag them, then raise the whole set as one task.
- **Workforce** — define roles (Line 1 Operator, QC Inspector, Maintenance
  Technician, ...) and roster people onto them by day and shift (Morning,
  Evening, Night, General). Mark someone on leave or swapped without deleting
  the slot.
- **Export / Import** — JSON backup of everything.

## Things worth adding next

- Live sync between open tabs using Supabase Realtime, instead of refreshing on
  focus.
- Photo upload per machine, stored in Supabase Storage.
- A read-only view for auditors, using a separate database role.
- Camera images or detection counts posted into the same database, so the to-do
  list and the vision system share one source of truth.
