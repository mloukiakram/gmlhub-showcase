# GML Hub


## Live demo

https://gmlhub-showcase.netlify.app — log in with username `demo`, password `demo1234`.

An internal email-operations toolkit I built with AI assistance and that my team
used daily at Traffic Loop. It brings the repetitive jobs of running
high-volume email infrastructure — cleaning bounced domains, checking PowerMTA
sessions, managing authorized IPs, generating VMTA/rDNS config — into one
authenticated web app instead of a pile of spreadsheets and scripts.

## Tools

- **BounceCleaner** — server/domain inventory with bulk removal of bounced
  domains, JSON import/export, history and undo/redo.
- **PMTA Monitor** — dashboard of PowerMTA users/sessions with assigned IPs,
  labels and colour markers.
- **MacroBouncer** — manages per-team authorized IP lists on a remote server
  over SFTP, with an admin-only PowerDNS restart action.
- **VMTA Duplicate** — generates PowerMTA virtual-MTA configuration blocks
  from IP/hostname lists.
- **AuraRemover** — filters VMTA entries by keyword or count from pasted
  sending data.
- **RDNS Generator** — builds reverse-DNS records from a list of IPs.
- **Bucket Tool** — embeds an external Google Cloud Storage bucket manager
  (configurable via `VITE_BUCKET_TOOL_URL`).

Plus user accounts (bcrypt + JWT), an admin panel for managing users, and
per-user server/IP sessions stored in MySQL.

## Architecture

- **Front end:** React + Vite + Tailwind CSS, React Router, TanStack Query
- **Back end:** Netlify Functions (Node) — `auth`, `admin-users`, `sessions`,
  `ips`, `macro-bouncer`
- **Database:** MySQL / TiDB via `mysql2`, schema in [`schema.sql`](schema.sql)
- **Remote ops:** `ssh2-sftp-client` for the authorized-IPs file and PowerDNS

## Setup

1. Install dependencies: `npm install`
2. Create the database tables from `schema.sql`.
3. Copy `.env.example` to `.env` and fill in your own values
   (`DATABASE_URL`, `JWT_SECRET`, `ADMIN_PASSWORD`, and optionally
   `ALLOWED_ORIGIN`, the `SSH_*` settings and `VITE_BUCKET_TOOL_URL`).
   On Netlify, set the same variables in Site settings → Environment variables.
4. Run locally with `npm start` (Netlify Dev) or `npm run dev` for the
   front end only.
5. Create users from the admin panel (log in with your `ADMIN_PASSWORD`).

## Security notes

- No secrets in code: admin password, JWT secret, database and SSH
  credentials all come from environment variables. The API fails closed
  (503 / refuses to sign tokens) when they are missing — there are no
  default or fallback credentials.
- Passwords are stored bcrypt-hashed and are never returned by the API.
- CORS is same-origin by default; set `ALLOWED_ORIGIN` to allow one
  specific origin.
- Login attempts are rate-limited per IP (in-memory per function instance,
  so it resets on cold starts — a basic brake, not a full WAF).
- The PowerDNS restart action requires an account with the `admin` role.
- API error responses are generic; details are logged server-side only.

This is a sanitized showcase version of the original internal tool: real
credentials, seed data and production IPs/hostnames have been removed.
