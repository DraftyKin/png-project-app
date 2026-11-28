# PNG Project App

Project management, recorded comms and contract control for construction firms in Papua New Guinea.
Built with **Expo (React Native)** for Android and iOS, and **Supabase** for the database, logins and storage.

> Every message recorded. Every decision checked. No work without sign-off.

---

## What works now (phases 1 and 2)

| Area | What it does |
|---|---|
| Company sign-up | The first user creates a company and becomes its admin. Each company's data is walled off by row-level security. |
| Command centre | Live tiles for projects, site diary, costs and people, plus a health strip (active jobs, budget used, diaries today). |
| Projects | Create projects with a client, budget and dates. See spend against budget, recent diary entries and costs. |
| Site diary | Daily weather, labour (workers × hours), plant hours per machine, issues and delays. |
| Costs | Materials, plant hire, labour, subcontract and other costs, logged against a project, with category totals. |
| People | Staff, subcontractors (with insurance expiry warnings) and client reps, with a recorded-comms consent flag. |
| Programme | Tasks and milestones per project, a Gantt chart with a today line, progress updates, and automatic Behind / On track / Done status. |
| Risk register | Likelihood × consequence ratings (High / Medium / Low, worked out by the database), a 3×3 heat map, controls, owners and review dates. Risks are numbered R-01, R-02… automatically. |
| Stakeholders | Engagement level, follow-ups due (overdue in red), one-tap Call / WhatsApp / Email, and a permanent contact log that updates each stakeholder's next action. |

The database already includes the tables and rules for phase 2: WhatsApp and email messages (write-once), decisions and contract checks, work packages, and the Approval to Commence sign-off (work cannot start until it is signed).

## Set up Supabase (about 10 minutes)

1. Create a free account at [supabase.com](https://supabase.com) and click **New project**. Pick the **Sydney** region, the closest to PNG.
2. Open **SQL Editor**, paste the contents of `supabase/migrations/0001_init.sql`, and click **Run**. Then do the same with `0002_programme_risks_stakeholders.sql`.
3. Open **Project Settings → API**. Copy the **Project URL** and the **publishable (anon) key**. Never use the `service_role` key in the app.
4. In this folder, copy `.env.example` to `.env` and paste both values in.
5. For quick testing, you can turn off **Authentication → Providers → Email → Confirm email**. Turn it back on before real users join.

## Run the app

```bash
npm install
npx expo start
```

Scan the QR code with **Expo Go** on your phone (Android or iPhone). Create your company, add a project, then log a diary entry and a cost.

Useful checks:

```bash
npx tsc --noEmit      # type-check
npx expo lint         # lint
```

## How the code is laid out

```
src/
  app/                    Screens (Expo Router: each file is a route)
    sign-in.tsx           Email and password sign-in
    create-company.tsx    New company and admin account
    (app)/                Signed-in area with the floating tab bar
      index.tsx           Command centre
      projects/           List, new, and project detail
      diary/              Diary list and new entry
      costs/              Cost list and new cost
      people/             Team list and add a person
      programme/          Gantt chart, tasks, milestones, progress updates
      risks/              Risk register with heat map
      stakeholders/       Engagement plan, follow-ups and contact log
  components/             UI kit (Hero, Card, Button, Field, Pill, TabBar) and icons
  lib/                    Supabase client, auth context, theme tokens, data types
supabase/migrations/      Database schema, security rules and business-rule triggers
```

## Security model

- Every row carries a `company_id`. Row-level security only lets members of that company read it.
- Roles: `admin`, `project_manager`, `supervisor`, `member`, `subcontractor`, `client`. Only admins and PMs manage projects and people. Clients and subcontractors cannot see costs.
- `messages` and `audit_log` are write-once: database triggers block edits and deletes, even from admins.
- Every change to core records is written to `audit_log`.
- A work package cannot move to "in progress" until its sign-off form is signed.

## Roadmap

| Phase | Scope |
|---|---|
| 1 (done) | Accounts, projects, site diary, costs, people |
| 2 (done) | Programme and milestones, risk register, stakeholders |
| 3 | WhatsApp Business Platform and Gmail/Outlook connection, recorded comms, decision detection |
| 4 | Contract upload and AI contract check, variation drafts, Approval to Commence with e-signature |
| 5 | Milestone reports (PDF), offline mode, talent directory and graduate placements |

## Building for the app stores

Use EAS Build (no Xcode or Android Studio needed): `npx eas-cli@latest build --platform android`. You need a Google Play developer account (US$25 once) for Android, and an Apple Developer account (US$99 a year) for iPhone.
