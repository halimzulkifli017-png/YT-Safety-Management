# Yuk Tung Safety Management (Supabase + Next.js)

Safety management system website with:
- Email/password sign up + login (Supabase Auth)
- Users upload PDF safety reports
- Admin dashboard to view report metadata (date/time, submission time) + download PDFs
- Admin uploads PDFs for users to download

---

## 1) Create Supabase project
1. Create a new project in Supabase
2. Go to **Project Settings → API**
   - Copy **Project URL**
   - Copy **anon public key**

---

## 2) Run the database schema (tables + RLS)
Supabase Dashboard → **SQL Editor** → run:
- `supabase/schema.sql`

This creates:
- `profiles` (with `is_admin`)
- `reports` (user report metadata)
- `admin_files` (admin uploads)
- RLS policies (security rules)

### Make yourself admin (IMPORTANT)
1. Sign up in the web app using this email: `halim.zulkifli017@gmail.com`
2. Supabase SQL Editor → run:
```sql
update public.profiles set is_admin = true where email = 'halim.zulkifli017@gmail.com';
```

---

## 3) Create Storage buckets + policies
Supabase Dashboard → **Storage**
1. Create a PRIVATE bucket: `user-reports`
2. Create a PRIVATE bucket: `admin-files`

Then Supabase SQL Editor → run:
- `supabase/storage-policies.sql`

---

## 4) Configure Auth (Email/Password)
Supabase Dashboard → **Authentication → Providers**
- Enable **Email**

Add redirect URLs:
- Local: `http://localhost:3000/**`
- Vercel: `https://YOUR-APP.vercel.app/**`

---

## 5) Configure environment variables
Create `.env.local` (copy from `.env.example`):
```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

---

## 6) Run locally
```bash
npm install
npm run dev
```
Open: http://localhost:3000

---

## 7) Deploy to Vercel
1. Push this repo to GitHub
2. Import into Vercel
3. Add environment variables in Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. In Supabase Auth settings, add your Vercel redirect URL.

---

## Routes (what you get)
- `/signup` – create account
- `/login` – login
- `/dashboard` – dashboard
- `/dashboard/reports/new` – submit PDF report (user)
- `/dashboard/reports` – list your reports + download
- `/dashboard/files` – download admin PDFs
- `/dashboard/admin/reports` – admin: list all reports + download
- `/dashboard/admin/files/upload` – admin: upload PDF for users
