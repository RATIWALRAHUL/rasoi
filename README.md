# Jaipur Rasoi — Authentic Rajasthani Restaurant (Storefront + Backend API + Admin Dashboard)

Full-stack Next.js App Router application for **Jaipur Rasoi**, featuring the customer storefront (`/`, `/menu`, `/stores`, `/about`, `/blog`, `/blog/[slug]`, `/careers`, `/faq`, `/contact`, `/profile`), REST API routes (`/api/*`), persistent seeded data storage, and the **Admin Command Center** (`/admin`).

## Quick Start (Zero-Config Local Run)

```bash
cp .env.example .env.local   # optional: defaults work out of the box
npm install
npm run dev
```

Open:
- Storefront: `http://localhost:3000`
- Admin Dashboard: `http://localhost:3000/admin`
- Live Customer Order Tracking: `http://localhost:3000/profile`

On initial boot, `src/lib/backend/seed.ts` automatically creates `data/db.json` with Jaipur Rasoi outlets (*Malviya Nagar*, *Vaishali Nagar*), 13 pure-veg dishes, sample orders (`#JR-84922`, etc.), table/banquet bookings, 5 culinary stories, 7 job openings, 8 FAQs, and seeded RBAC accounts.

## Production Build

Set `JWT_SECRET` and `JWT_REFRESH_SECRET` first (see `.env.example`): in production the server refuses to sign sessions with the built-in dev secrets.


```bash
npm run typecheck
npm run lint
npm run build
npm run start
```

## Demo Credentials

- **Admin:** `admin@jaipurrasoi.com` / `JaipurAdmin@2026`
- **Kitchen Staff:** `kitchen@jaipurrasoi.com` / `Kitchen@2026`
- **Customer:** `rahul.kumawat@email.com` / `Rahul@2026`

## Database & Storage Notes

- **Zero-Setup Persistence:** Stored atomically in `./data/db.json` (configurable via `JAIPUR_DB_PATH`). Uploaded dish photos and candidate PDF/DOCX resumes are written to `./data/uploads` (configurable via `UPLOAD_LOCAL_DIR`) and served at `/uploads/{images,resumes}/<filename>`.
- **PostgreSQL / Prisma Schema:** See [`prisma/schema.prisma`](./prisma/schema.prisma) and `DATABASE_URL` in [`.env.example`](./.env.example) for relational database deployment.
- **Password reset:** "Forgot Password" emails a single-use link (valid 30 minutes) to `/reset-password`. Set `SITE_URL` and `RESEND_API_KEY` for real delivery; without an email provider the link is printed in the `npm run dev` console. Changing a password signs out that account's older sessions.
- **Transactional Alerts:** Setting `RESEND_API_KEY` or `NOTIFICATION_WEBHOOK_URL` dispatches order, reservation, newsletter, and career notifications automatically.
