# Expense Tracker — Setup Guide

## 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a free account.
2. Click **New Project**, choose a name and password, select a region.
3. After the project is created, go to **Settings → API**:
   - Copy **Project URL** → this is your `SUPABASE_URL`
   - Copy **anon (public) key** → this is your `VITE_SUPABASE_ANON_KEY`
   - Copy **service_role key** → this is your `SUPABASE_SERVICE_KEY` (keep this secret!)

## 2. Run the SQL Migration

1. In your Supabase dashboard, go to **SQL Editor** (left sidebar).
2. Click **New Query**.
3. Paste the entire contents of [`supabase_migration.sql`](./supabase_migration.sql) into the editor.
4. Click **Run** (or press Ctrl+Enter).
5. You should see "Success" — both `profiles` and `transactions` tables are now created with RLS enabled.

## 3. Deploy the Python Backend to Vercel

### Prerequisites
- Install [Vercel CLI](https://vercel.com/docs/cli): `npm i -g vercel`

### Steps
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Login to Vercel:
   ```bash
   vercel login
   ```
3. Deploy:
   ```bash
   vercel --prod
   ```
4. In the **Vercel Dashboard** → your project → **Settings → Environment Variables**, add:
   - `SUPABASE_URL` = your Supabase Project URL
   - `SUPABASE_SERVICE_KEY` = your Supabase service_role key
5. Redeploy after setting env vars:
   ```bash
   vercel --prod
   ```
6. Note the deployed URL (e.g. `https://your-backend.vercel.app`) — this is your `VITE_API_URL`.

## 4. Deploy the React Frontend to Netlify

### Prerequisites
- A [Netlify](https://netlify.com) account

### Steps (Git-based deploy)
1. Push your `frontend/` folder to a Git repo (GitHub, GitLab, etc.).
2. In Netlify dashboard → **Add new site → Import an existing project**.
3. Select your repo, set:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist`
4. Go to **Site settings → Environment variables** and add:
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
   - `VITE_API_URL` = your Vercel backend URL (e.g. `https://your-backend.vercel.app`)
5. Trigger a redeploy.

### Steps (CLI deploy)
```bash
cd frontend
npm run build
npx netlify deploy --prod --dir=dist
```

## 5. Connect Everything

| Variable | Where to Set | Value |
|---|---|---|
| `SUPABASE_URL` | Backend `.env` / Vercel | `https://xxxxx.supabase.co` |
| `SUPABASE_SERVICE_KEY` | Backend `.env` / Vercel | `eyJhbGc...` (service_role key) |
| `VITE_SUPABASE_URL` | Frontend `.env` / Netlify | `https://xxxxx.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Frontend `.env` / Netlify | `eyJhbGc...` (anon key) |
| `VITE_API_URL` | Frontend `.env` / Netlify | `https://your-backend.vercel.app` |

### CORS
After deploying, update `main.py` to add your Netlify URL to the `allow_origins` list:
```python
allow_origins=[
    "http://localhost:5173",
    "https://your-site.netlify.app",
],
```
Then redeploy to Vercel.

## 6. Local Development

### Backend
```bash
cd backend
pip install -r requirements.txt
# Create .env with SUPABASE_URL and SUPABASE_SERVICE_KEY
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
# Create .env with VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_API_URL=http://localhost:8000
npm run dev
```

Open `http://localhost:5173` — you should see the login page.
