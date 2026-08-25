# Family Budget

A multi-tenant family budgeting web app. Each family signs in with a shared account, tracks
categorised income/outgoings per household member, sets budgets, and reviews spend through a
dashboard and reports.

## Tech stack

- **Frontend:** React 18 + Vite + JavaScript, Axios, React Router, Recharts, Phosphor Icons
- **Backend:** PHP 8+ REST API (no framework, no Composer dependency)
- **Database:** MySQL / MariaDB
- **Auth:** JWT (HS256, hand-rolled — see `api/jwt.php`), stored in `localStorage`
- **Styling:** Single CSS file (`src/styles/index.css`) with custom properties, no
  inline styles except where CSS custom properties need per-instance dynamic values (colours)

## Project structure

The Vite/React app lives directly at the project root; `api/` is the only subfolder (the PHP
backend).

```
budget/
├── api/                    PHP REST backend
│   ├── cors.php             shared CORS handler, required first by every endpoint
│   ├── db.php                PDO connection
│   ├── jwt.php                dependency-free HS256 JWT encode/decode
│   ├── auth.php                JWT auth middleware (require_auth())
│   ├── config.php               loads .config.json
│   ├── .config.json               DB credentials + JWT secret (gitignored)
│   ├── schema.sql                  MySQL schema
│   ├── default_categories.php       starter categories seeded on registration
│   ├── auth/                         register, login, forgot/reset password
│   ├── members/, categories/, transactions/, budgets/    resource CRUD (index.php per resource)
│   └── reports/                       summary, by-category, by-member, budget-vs-actual, trend
├── public/.config.json     apiBaseUrl — edit this per environment, no rebuild needed
├── src/
│   ├── api/                 axios instance + endpoint wrappers
│   ├── context/               AuthContext, FamilyContext
│   ├── hooks/                   useAuth, useFamily, useCountUp
│   ├── components/                Layout, Dashboard, Transactions, Categories, Budgets, Reports, UI
│   ├── pages/                       one file per route
│   └── styles/index.css              design system
├── index.html, vite.config.js, package.json   Vite app root
├── .htaccess                Root SPA fallback (production only — see Deployment)
└── LICENSE
```

## Local development

### Database

```
mysql -u root -p < api/schema.sql   # or run against your `family_budget` database
```

Edit `api/.config.json` with your DB host/name/user/password and a JWT secret.

### Backend

The API is plain PHP with no build step. Two ways to run it locally:

**Option A — Laragon/Apache (matches the project's usual convention).**
Point Laragon's Apache document root at this project's root folder (`E:\budget`), so
`http://localhost/api/...` serves `api/` via `api/.htaccess`'s rewrite rules.

**Option B — PHP's built-in server**, if you don't want to repoint Apache away from another
project. `php -S` doesn't read `.htaccess`, so use a small router script that mirrors
`api/.htaccess`'s rewrite rules (extension-less routes like `/api/auth/login`, and
`/api/{resource}/{id}` → `{resource}/index.php?id={id}`), then:

```
php -S localhost:8091 -t . path/to/router.php
```

Update `public/.config.json`'s `apiBaseUrl` to match whichever option you use.

### Frontend

```
npm install
npm run dev
```

Vite runs on its own dev port; no proxy is needed since the API base URL is read from
`.config.json` at runtime.

## Deployment (Hostinger / DreamHost shared hosting)

1. Build the app: `npm run build` — outputs to `dist/`.
2. Copy the **contents** of `dist/` to your hosting document root, alongside the `api/` folder
   (so `api/` sits next to `index.html`).
3. Edit the deployed `.config.json` (the one next to `index.html`) to point `apiBaseUrl` at your
   production API URL (e.g. `https://yourdomain.example/api`).
4. Edit `api/.config.json` on the server: set real DB credentials, a strong JWT secret, and set
   `cors.production_origin` to your live domain.
5. The root `.htaccess` handles SPA fallback (any non-file, non-`/api/` request serves
   `index.html` so React Router can take over) and `api/.htaccess` handles the API's clean URLs.
6. If DreamHost: PHP runs via FastCGI/PHP-FPM, not mod_php — don't add `php_flag` /
   `php_value` / `php_admin_flag` directives to any `.htaccess` file, they'll 500 the whole
   directory.

## Notes on design decisions

- **JWT storage:** `localStorage`, not an httpOnly cookie — a deliberate simplification to avoid
  `credentials`/`SameSite`/CORS complexity across the Laragon (`:80`) + Vite (separate port) local
  dev split, and to match this project's usual auth pattern.
- **Recurring transactions:** manual re-entry only, no auto-generated future transactions.
  `is_recurring` / `recurrence_label` exist purely for the "duplicate last" quick-add flow and
  reporting filters.
- **Budgets:** `effective_from`-dated rows preserve history — changing a budget mid-year doesn't
  rewrite the past; reports always join to the budget row effective on the transaction's date.

## License

Released under **Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
(CC BY-NC-SA 4.0)**. See [LICENSE](LICENSE) or
https://creativecommons.org/licenses/by-nc-sa/4.0/
