# Nexus Physiotherapy & Stroke Rehabilitation — Clinic Management System

A production-ready clinic management system for physiotherapy and stroke rehabilitation clinics.

**Stack:** React 18 + TypeScript + Vite + Tailwind CSS + Supabase (PostgreSQL, Auth, Storage, Edge Functions)

## Features

- Role-based access control (Admin, Physiotherapist, Receptionist) with Row Level Security
- Patient management with unique patient codes
- Appointment calendar (FullCalendar)
- Treatment plans and SOAP session notes
- Outcome measures tracking
- Billing / Invoices / Payments
- Inventory with low-stock alerts
- Automated appointment reminders (Twilio SMS / Resend email)
- Private document storage with signed URLs
- Audit logging
- GitHub Pages deployment ready (HashRouter)

## Quick Start

### 1. Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Note Project URL and anon key (Settings → API)
3. Install Supabase CLI and link:
   ```bash
   npm install -g supabase
   supabase login
   supabase link --project-ref <your-project-ref>
   supabase db push
   ```
4. Deploy Edge Functions:
   ```bash
   supabase functions deploy send-reminders
   supabase functions deploy low-stock-alert
   ```
5. Set secrets for Twilio / Resend as needed
6. Create initial admin user in Auth → Users:
   - Email: `admin@nexusphysio.clinic`
   - Password: `NexusAdmin!2025` (change immediately)
7. Run the seed SQL (or the seed migration will handle promotion)

### 2. Frontend

```bash
git clone https://github.com/Bekimoon0043/nexus-clinic.git
cd nexus-clinic
cp .env.example .env.local
# Edit .env.local with your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

### 3. GitHub Pages Deployment

1. Add repository secrets:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
2. Enable GitHub Pages → Source: GitHub Actions
3. Push to `main` — the workflow deploys automatically

> **Note:** Update `base` in `vite.config.ts` if your repo name differs from `nexus-clinic`.

## Initial Admin Credentials

| Field    | Value                      |
|----------|----------------------------|
| Email    | admin@nexusphysio.clinic   |
| Password | NexusAdmin!2025            |
| Role     | admin                      |

**Change the password and enable MFA immediately after first login.**

## Architecture Highlights

- **RLS everywhere** — security boundary is the database, not the anon key
- **Private storage** for patient documents
- **pg_cron + Edge Functions** for scheduled reminders and alerts
- **Audit trail** on critical tables
- **HashRouter** for reliable GitHub Pages routing

## License

Private / clinic use. Adjust as needed.
