# KidZone Admin

Operator dashboard for **KidZone**, an AI-assisted learning app for children on Android
(`uz.kidzone.app`). This is the web console behind the product: it manages content,
inspects what children actually did in the app, and drives the engagement jobs that run
against the KidZone backend.

Built and maintained by [Komiljon Turayev](https://github.com/KomiljonTurayev).

## Features

- **Authentication with enforced session expiry** — `PrivateRoute` and the axios layer
  both check the token's `expiresAt`, so an expired session cannot keep calling the API.
- **Users** — paginated listing, per-user detail with a paged activity history, and
  guarded deletion.
- **Content management** — full create / edit / delete flows for learning categories
  and in-app banners, each with its own table and confirmation dialog.
- **Push notifications** — compose and dispatch pushes to app users.
- **Streak reminders** — trigger a reminder run manually, review the history of previous
  runs, and delete runs that should not be kept.
- **Dashboard and stats** — product metrics pulled from the backend.
- **Shared data layer** — a generic CRUD helper plus one typed module per resource under
  `src/api`, with `QueryStateWrapper` and `PaginationControls` keeping loading, error and
  paging behaviour consistent across every screen.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | React + TypeScript |
| Build tool | Vite |
| UI | shadcn/ui + Tailwind CSS |
| Server state | TanStack Query |
| HTTP | axios |
| Routing | React Router (`src/routes.tsx`) |
| Tests | Vitest |
| Deployment | Docker, Render (`render.yaml`), Vercel (`vercel.json`) |

## Project structure

```
src/
├── api/         one typed module per resource (auth, users, categories,
│                banners, push, stats, streakReminders) over a shared axios
│                client and a generic CRUD helper
├── components/  tables, dialogs, Layout, PrivateRoute, QueryStateWrapper,
│                PaginationControls, and the shadcn/ui primitives in ui/
├── hooks/       TanStack Query hooks
├── lib/         auth guard, token handling, shared helpers
├── pages/       route-level screens (login, dashboard, users, categories,
│                banners, push, streak reminders, stats)
├── test/        Vitest suites
├── routes.tsx   route table
└── types.ts     shared API types
```

## Getting started

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

The dev server defaults to `http://localhost:8080` for the backend. To point it
somewhere else, create a `.env.local`:

```
VITE_API_URL=https://your-backend-host/
```

Other scripts:

```bash
npm run build     # type-check, then build for production
npm run preview   # serve the production build locally
npm run lint      # ESLint
npm test          # Vitest
```

A Postman collection for the backend API is included as
`kidzone-api.postman_collection.json`.

## Contributing

Issues and pull requests are welcome. For behavioural changes, please open an issue
first so the approach can be agreed before the code is written.

## License

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE).
