# MH Ops CRM — Marketplace Homes

## Deploy to Vercel (Step by Step)

### 1. Run the Supabase SQL
- Go to your Supabase project → SQL Editor
- Paste and run the contents of `supabase-schema.sql`

### 2. Push to GitHub
- Go to github.com → New repository → name it `mh-ops-crm`
- Upload all these files (drag and drop the folder)

### 3. Deploy on Vercel
- Go to vercel.com → Add New Project
- Import your GitHub repo
- Add these Environment Variables:
  - `REACT_APP_SUPABASE_URL` = your Supabase project URL
  - `REACT_APP_SUPABASE_ANON_KEY` = your publishable key
- Click Deploy

Your app will be live at a URL like `mh-ops-crm.vercel.app`
