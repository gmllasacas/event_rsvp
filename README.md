# Corporate Event Invitation & RSVP Platform

**Languages / Idiomas:** [English](README.md) | [Español](README.es.md)

![React](https://img.shields.io/badge/React-19-20232A?style=flat&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![PHP](https://img.shields.io/badge/PHP-8.1+-777BB4?style=flat&logo=php&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=flat&logo=sqlite&logoColor=white)
![Apache](https://img.shields.io/badge/Apache-HTTP_Server-D22128?style=flat&logo=apache&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat&logo=nodedotjs&logoColor=white)

---

Full-stack web application built to deliver interactive corporate holiday invitations, manage attendance confirmations (RSVP), and provide real-time administrative reporting.

Designed to pair a tactile 3D frontend experience with a lightweight, zero-dependency PHP REST API backed by SQLite in WAL mode.

![Interactive 3D Envelope Preview](public/event_project.png)

---

## Key Highlights

* **Interactive 3D Envelope UX:** 360-degree rotatable envelope with wax seal animation using CSS 3D transforms (`preserve-3d`), ambient snowfall effects, celebratory confetti, and smart background audio that auto-pauses when switching browser tabs.
* **Bilingual Support (ES / EN):** Native React Context localization with `localStorage` persistence and dynamic route-aware page titles.
* **Admin Dashboard (`/admin`):** Password-protected management portal featuring live KPIs (confirmed guests, total passes, declined, DJ song requests), search/status filters, guest CRUD, and sanitized CSV export.
* **Zero-Framework PHP Backend + SQLite WAL:** Fast, portable REST API using PDO prepared statements, automatic schema migration, and Write-Ahead Logging (`WAL`) for safe concurrent access.
* **Security by Design:** IP-based rate limiting on login and ID verification endpoints, time-bound HMAC admin tokens, CSV formula injection neutralization, restricted CORS, and `.htaccess` directory protection.
* **Single-Command Production Packaging:** Automated release script (`npm run package`) builds the frontend and bundles `deploy_evento.zip` while excluding `.env` secrets and local SQLite files.

---

## Architecture & Tech Stack

```mermaid
flowchart LR
    Client["React 19 + TypeScript SPA"] -->|"HTTP / JSON"| Server["Apache / Vite Proxy"]
    Server -->|"REST API"| API["PHP 8 (HMAC Auth, Rate Limit)"]
    API -->|"PDO + WAL"| DB[("SQLite 3")]
```

| Layer | Technologies | Notes |
|---|---|---|
| **Frontend** | React 19, TypeScript 5.7, Vite 6, Tailwind CSS 3.4 | Lucide React, Canvas Confetti, native i18n |
| **Backend** | PHP 8.1+ | Native REST architecture, zero dependencies |
| **Database** | SQLite 3 | PDO prepared statements, WAL mode, CSV seed |
| **Server** | Apache (`mod_rewrite`, `mod_headers`) | Laragon, XAMPP, Docker, VPS, or cPanel |

---

## Application Routes

| Route | Purpose | Access |
|---|---|---|
| `/` | Interactive 3D envelope, ID verification, and RSVP flow | Public |
| `/history` | Brand history and official event schedule | Public |
| `/admin` | Real-time metrics, guest management, DJ playlist, CSV export | Admin Password |

---

## Quick Start (Local Demo)

### Prerequisites
* Node.js 18+ and npm
* PHP 8.1+ (`pdo_sqlite`, `sqlite3`, `mbstring`) served via Apache/Laragon (or PHP built-in server)

### Setup
1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   ```bash
   cp api/.env.example api/.env
   ```
   Edit `api/.env` and set `ADMIN_PASSWORD` and `ADMIN_TOKEN_SALT`.
3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Vite runs on `http://localhost:5173` and automatically proxies `/api` requests to your local Apache project folder (override with `VITE_API_URL` if needed).

### Testing Notes
* **Automatic Database Seed:** On the first API request, SQLite creates `api/data/database.sqlite` and seeds 15 sample guests from `api/data/invitados.csv`.
* **Sample Guest ID (DNI):** Use `10000001` (or any entry in `api/data/invitados.csv`) to unlock the invitation.
* **RSVP Deadline:** Configured centrally in [config/deadline.json](config/deadline.json). If testing after the configured date, set `deadlineIso` to a future timestamp to preview the active RSVP flow (otherwise the post-deadline notice is shown).

---

## Architecture Overview

```text
evento/
├── src/                  # React 19 + TypeScript SPA, 3D envelope UI, locales, API clients
├── api/                  # PHP 8 REST API (verify, rsvp, admin, deadline, db) + SQLite data/
├── config/               # Shared RSVP deadline configuration (deadline.json)
├── public/               # Apache SPA rewrite rules (.htaccess) and static assets
└── build_deploy.cjs      # Production packager generating deploy_evento.zip
```

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts Vite dev server (`http://localhost:5173`) with `/api` proxy |
| `npm run build` | Runs TypeScript check (`tsc`) and builds production assets to `dist/` |
| `npm run package` | Builds frontend and packages `deploy_evento.zip` (excludes secrets & DB) |
| `npm run preview` | Previews the compiled production bundle locally |
