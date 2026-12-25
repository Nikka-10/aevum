# AEVUM — Angular luxury watch boutique

A university coursework project built with Angular 20 and a small Express REST API with SQLite persistence. Original design inspired by the animated watch reference: https://width-derby-69581914.figma.site/

## Run locally (Windows / VS Code)

Use Node.js 24 LTS (the backend uses the built-in `node:sqlite` module). Open the extracted `aevum` folder in VS Code. Install dependencies once:

```bash
npm ci
```

Open two terminals in the same project folder:

**Terminal 1 — backend** (port 3000):

```bash
npm run api
```

**Terminal 2 — Angular** (port 4200):

```bash
npm start
```

Open http://localhost:4200. The Angular development proxy forwards `/api` calls to the Express server. Both terminals must remain running.

The API creates a local database and random JWT signing secret in `server/data/` on first start. This directory is ignored by Git. No separate database program, manual SQL setup or Laravel installation is needed.

### Create an administrator

In a third terminal, run:

```bash
npm run admin -- admin@example.com
```

Enter a password of 8–128 characters at the local terminal prompt (visible while typing). Then sign in using that email/password on the website. Admin accounts are created by this trusted local CLI only; registration always creates a customer, irrespective of the submitted role. Choose your own strong password. There are no preconfigured admin passwords.

## Implemented functionality (v0.2)

- Home: live CSS clock, editorial design and dynamic catalog.
- Collection, detail by ID, search, dynamic collection filtering and price sorting.
- Watch details: product photo, interactive dial preview, favorite, reserve and compare.
- Atelier, Favorites (browser-local), Compare (two selectable models).
- Register and Login: Angular reactive forms, JWT returned by API, route guards, bearer interceptor.
- Account: reservation history, cancellation and logout.
- Admin: add/edit/archive watches and approve/reject/complete/cancel reservations.
- SQLite persists accounts, catalog, sessions and reservation history. Archiving products retains existing reservations.
- Real HTTP GET/POST/PATCH/DELETE, Angular DI, services, built-in directives and pipes, RxJS.

### API routes

| Method | Route | Access |
|---|---|---|
| GET | /api/watches, /api/watches/:id | Public |
| POST | /api/auth/register, /api/auth/login | Public |
| GET | /api/auth/me | Authenticated |
| POST | /api/auth/logout | Authenticated |
| POST, PATCH, DELETE | /api/watches, /api/watches/:id | Admin |
| GET, POST | /api/reservations | Own customer account |
| PATCH | /api/reservations/:id/cancel | Own active reservation |
| GET | /api/admin/reservations | Admin |
| PATCH | /api/admin/reservations/:id | Admin |

Passwords are salted and hashed with scrypt. JWTs are signed, verified and expire after an hour. Session IDs are checked in the database and revoked on logout. Angular's guards verify the current account with the API, and server middleware enforces permissions. SessionStorage holds the current browser session token.

## Verify

```bash
npm run build
npm run test:api
```

The API test creates an isolated temporary database and checks invalid registration, duplicate registration, valid and invalid JWTs, role escalation prevention, admin CRUD, reservation creation/duplicate prevention, cross-account access denial, status updates, archiving, cancellation and token revocation.

## Scope and limitations

This is a local coursework application, not a deployment-ready retailer. No real payment, order fulfillment, inventory quantities, external mail or email verification. Catalog descriptions, prices, names and imagery are fictional. Uploaded catalog images are not implemented: the admin selects from three included photo styles. Favorites are browser-local. The frontend production compile and development proxy were verified, and API integration tests pass; full browser UI end-to-end testing remains to be done.

The API is intentionally local-only. A production deployment would require HTTPS, secure session/CSRF/XSS strategy, rate limits, stronger operational controls and deployment setup.

Git history is included, but the repository has not been pushed to GitHub. Continue adding real commits as the project evolves.
