# Deploying to Plesk via Git

LPDHI Ticket Management System — Laravel 12 + Inertia + React.

## Prerequisites on the Plesk server

- **PHP 8.2+** (Plesk → domain → *PHP Settings*)
- Required PHP extensions: `mbstring`, `pdo_mysql`, `openssl`, `tokenizer`, `xml`,
  `ctype`, `json`, `fileinfo`, `zip`, `gd`, `bcmath`, `curl`
- **Composer** (Plesk ships a Composer UI; or via SSH)
- **Node.js 20+** (Plesk → *Node.js* extension — needed only to build front-end assets)
- **MySQL** database + user (create in Plesk → *Databases*)

---

## 1. Connect the Git repository

Plesk → your domain → **Git** → *Add Repository*:

- **Remote Git hosting** (GitHub/GitLab): paste the HTTPS/SSH URL, branch `main`.
  Add Plesk's deploy key to the repo if using SSH/private.
- Repository path: e.g. `httpdocs` (Plesk clones here).

Enable **automatic deployment** so every push triggers a pull + the actions below.

## 2. Set the Document Root to `public/`

**Critical Laravel step.** Plesk → *Hosting Settings* (or *Apache & nginx Settings*):

```
Document root:  httpdocs/public
```

Without this, visitors see the file listing instead of the app, and routing breaks.

## 3. Deployment Actions

Plesk → Git → *Deployment Actions* — runs on every deploy:

```bash
composer install --no-dev --optimize-autoloader
npm ci && npm run build
php artisan migrate --force
php artisan storage:link
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

> `--force` lets migrations run non-interactively in production.
> `storage:link` is idempotent — safe to re-run.

## 4. Create `.env` on the server (once)

`.env` is **not** in Git (secrets). Create it once in the repo root via SSH or
Plesk File Manager, using the template below, then generate the app key:

```bash
php artisan key:generate
php artisan migrate --force --seed   # first deploy only, to seed departments/categories/admin
```

### Production `.env` template

```ini
APP_NAME="LPDHI TMS"
APP_ENV=production
APP_KEY=                      # set by `php artisan key:generate`
APP_DEBUG=false
APP_TIMEZONE=Asia/Manila
APP_URL=https://tickets.yourdomain

APP_LOCALE=en
APP_FALLBACK_LOCALE=en

LOG_CHANNEL=stack
LOG_LEVEL=error

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=your_plesk_db_name
DB_USERNAME=your_plesk_db_user
DB_PASSWORD=your_plesk_db_password

SESSION_DRIVER=database
SESSION_LIFETIME=120
SESSION_SECURE_COOKIE=true     # only if serving over HTTPS

QUEUE_CONNECTION=sync          # no queue worker needed (notifications are DB-polled)
FILESYSTEM_DISK=local
CACHE_STORE=database
BROADCAST_CONNECTION=log

MAIL_MAILER=log                # switch to smtp when you configure real email
```

## 5. File permissions

`storage/` and `bootstrap/cache/` must be writable by the web user. On SSH:

```bash
chmod -R ug+rwx storage bootstrap/cache
```

If you hit a **500 error** right after deploy, this is the first thing to check
(along with `storage/logs/laravel.log`).

## 6. SSL

Plesk → *SSL/TLS Certificates* → issue a free **Let's Encrypt** cert, enable
"redirect to HTTPS". Then set `APP_URL=https://...` and `SESSION_SECURE_COOKIE=true`.

---

## Updating after the first deploy

```bash
# locally
git add -A && git commit -m "your change" && git push
```

Plesk auto-pulls and re-runs the Deployment Actions. For front-end-only changes
this rebuilds assets; for schema changes `migrate --force` applies new migrations.

## First-run checklist

- [ ] Document root points to `public/`
- [ ] `.env` created, `APP_KEY` generated, `APP_DEBUG=false`
- [ ] DB migrated (and seeded on first deploy)
- [ ] `storage:link` created (attachments/logo load)
- [ ] `storage/` + `bootstrap/cache/` writable
- [ ] At least one admin user exists (from seeder or created via tinker)
- [ ] HTTPS + `APP_URL` correct

## Notes specific to this app

- **No queue worker / cron required** — notifications use database polling by design.
- **User uploads** live in `storage/app/` (gitignored) — they persist on the server
  across deploys and are never overwritten by Git.
- **FULLTEXT search** requires MySQL (it is — good). Do not switch the production DB
  to SQLite; ticket search uses `whereFullText`.
- If you change front-end code, the deploy **must** run `npm run build` — there is no
  Vite dev server in production.
