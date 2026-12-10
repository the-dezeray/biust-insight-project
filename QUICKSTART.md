# Quick Start Guide

Get BIUST Insight 4.2 up and running in 5 minutes!

## Prerequisites Checklist

- [ ] Node.js 18+ installed
- [ ] pnpm installed (or npm/yarn)
- [ ] Supabase account created
- [ ] Git installed

## Step-by-Step Setup

### 1. Install Dependencies (1 min)

```bash
pnpm install
```

### 2. Set Up Supabase (2 min)

1. **Create a project:**
   - Go to [supabase.com](https://supabase.com/dashboard)
   - Click "New Project"
   - Choose a name, database password, and region
   - Wait for provisioning (~1 min)

2. **Run the migration:**
   - In your Supabase project, go to **SQL Editor**
   - Click "New Query"
   - Copy all content from `supabase/migrations/0001_init.sql`
   - Paste and click "Run"
   - You should see "Success" messages

3. **Get your credentials:**
   - Go to **Project Settings** > **API**
   - Copy these values:
     - Project URL
     - `anon` `public` key
     - `service_role` `secret` key

### 3. Configure Environment (1 min)

1. **Edit `.env.local`:**

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
ADMIN_EMAILS=your.email@example.com
DOWNLOAD_URL_EXPIRY=300
```

2. **Replace:**
   - `your-project-id` with your actual project ID
   - `your-anon-key-here` with your anon key
   - `your-service-role-key-here` with your service role key
   - `your.email@example.com` with your email

### 4. Seed the Database (30 sec)

```bash
pnpm seed
```

You should see:
```
🚀 BIUST Insight Database Seeding Tool
✅ Database connection successful
📚 Seeding subjects...
  ✅ 10 subjects ready.
✅ Seeding completed successfully!
```

### 5. Start the Server (10 sec)

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

### 6. Create Your Account & Test

1. **Sign up:**
   - Click "Sign up" on the login page
   - Use the email you added to `ADMIN_EMAILS`
   - Create a password
   - Check your email for confirmation link
   - Click the link to verify

2. **Sign in:**
   - Go back to [http://localhost:3000/login](http://localhost:3000/login)
   - Enter your credentials
   - You should be redirected to the home page

3. **Test upload (as admin):**
   - Look for "Upload" in the sidebar
   - Click it
   - Upload a test PDF
   - Fill in: Module code (e.g., `COMP 101`), Title, Category, Year
   - Click "Upload"
   - You should see a success message!

## Troubleshooting

### "Supabase is not configured yet"
- Check `.env.local` exists and has all values
- Restart the dev server: `Ctrl+C` then `pnpm dev`

### "No subject with prefix X exists yet"
- Run the seed script: `pnpm seed`

### "You do not have permission to upload"
- Check your email is in `ADMIN_EMAILS`
- Make sure the email matches exactly
- Restart the dev server

### Upload button doesn't appear
- The upload button is shown to all authenticated users
- Admin permissions are checked when you actually try to upload

### Database connection failed
- Check your Supabase credentials are correct
- Make sure you've run the migration script
- Check your internet connection

## Next Steps

- [ ] Upload more documents
- [ ] Test search functionality
- [ ] Browse courses
- [ ] Set up more admin users (see [ADMIN_SETUP.md](./ADMIN_SETUP.md))
- [ ] Deploy to production (see [README.md](./README.md#deployment))

## Need More Help?

- **Full documentation:** [README.md](./README.md)
- **Admin setup:** [ADMIN_SETUP.md](./ADMIN_SETUP.md)
- **What changed:** [CHANGES.md](./CHANGES.md)

---

**Estimated total time:** ~5 minutes

🎉 **Congratulations!** You're now running BIUST Insight 4.2!
