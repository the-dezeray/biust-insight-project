# Admin Management Guide

> **Legacy:** Uploads are now open to every signed-in user, so admin setup is no longer required to upload documents. This guide is kept for deployments that still want to restrict uploads with custom RLS policies.

This guide explains how to set up and manage admin users for BIUST Insight 4.2.

## Table of Contents

- [Overview](#overview)
- [Admin Methods](#admin-methods)
- [Setup Instructions](#setup-instructions)
- [Managing Admins](#managing-admins)
- [Testing Admin Access](#testing-admin-access)
- [Troubleshooting](#troubleshooting)
- [Security Best Practices](#security-best-practices)

## Overview

BIUST Insight uses a dual admin authentication system:

1. **Email-based**: Simple, environment-variable approach (recommended for development/testing)
2. **Role-based**: Database-driven approach (recommended for production)

Both methods work simultaneously - a user is considered an admin if they satisfy **either** condition.

## Admin Methods

### Method 1: Email-based (Development/Testing)

**Pros:**
- Quick setup
- No database changes required
- Easy to add/remove admins

**Cons:**
- Requires server restart when changing admins
- Admins are environment-specific
- Less flexible than role-based

**How it works:** The upload action checks if the user's email matches any email in the `ADMIN_EMAILS` environment variable.

### Method 2: Role-based (Production)

**Pros:**
- Dynamic - no restart needed
- Centralized management in Supabase
- Can be managed via admin UI (if you build one)
- More scalable

**Cons:**
- Requires database access to set up
- Slightly more complex initial setup

**How it works:** The upload action checks if the user has `role: 'admin'` in their Supabase user metadata.

## Setup Instructions

### Email-based Setup

1. **Open `.env.local`**

2. **Add admin emails:**

```env
ADMIN_EMAILS=admin@biust.ac.bw,maintainer@example.com,student@biust.ac.bw
```

**Format:**
- Comma-separated list
- No spaces between emails
- Emails are case-insensitive

3. **Restart the dev server:**

```bash
pnpm dev
```

4. **Test:** Sign in with one of the admin emails - you should see the Upload button in the sidebar.

### Role-based Setup

#### Option A: Via Supabase Dashboard (Recommended)

1. **Go to your Supabase project**
   - Open [https://supabase.com/dashboard](https://supabase.com/dashboard)
   - Select your project

2. **Navigate to Authentication**
   - Click **Authentication** in the left sidebar
   - Click **Users**

3. **Select a user**
   - Find the user you want to make an admin
   - Click on their email to open the user details

4. **Edit User Metadata**
   - Scroll down to **User Metadata** section
   - You'll see a JSON editor with content like:
     ```json
     {}
     ```
   - Change it to:
     ```json
     {
       "role": "admin"
     }
     ```

5. **Save changes**
   - Click **Save** or **Update user**

6. **Test immediately** - no restart needed!

#### Option B: Via SQL (Advanced)

If you need to set admin role for multiple users or automate the process:

1. **Open SQL Editor** in Supabase Dashboard

2. **Run this query:**

```sql
-- Set admin role for a specific user by email
UPDATE auth.users
SET raw_user_meta_data = jsonb_set(
  COALESCE(raw_user_meta_data, '{}'::jsonb),
  '{role}',
  '"admin"'
)
WHERE email = 'admin@biust.ac.bw';
```

3. **For multiple users:**

```sql
-- Set admin role for multiple users
UPDATE auth.users
SET raw_user_meta_data = jsonb_set(
  COALESCE(raw_user_meta_data, '{}'::jsonb),
  '{role}',
  '"admin"'
)
WHERE email IN (
  'admin@biust.ac.bw',
  'maintainer@example.com',
  'supervisor@biust.ac.bw'
);
```

4. **Verify the change:**

```sql
-- Check admin users
SELECT id, email, raw_user_meta_data->>'role' as role
FROM auth.users
WHERE raw_user_meta_data->>'role' = 'admin';
```

## Managing Admins

### Adding an Admin

**Email-based:**
```env
# Before
ADMIN_EMAILS=admin@biust.ac.bw

# After
ADMIN_EMAILS=admin@biust.ac.bw,newadmin@biust.ac.bw
```
Restart the server.

**Role-based:**
1. Go to Supabase Dashboard > Authentication > Users
2. Select the user
3. Add `{"role": "admin"}` to User Metadata
4. Save

### Removing an Admin

**Email-based:**
```env
# Before
ADMIN_EMAILS=admin@biust.ac.bw,oldadmin@biust.ac.bw

# After
ADMIN_EMAILS=admin@biust.ac.bw
```
Restart the server.

**Role-based:**

Via Dashboard:
1. Go to Supabase Dashboard > Authentication > Users
2. Select the user
3. Change `{"role": "admin"}` to `{}` or `{"role": "user"}`
4. Save

Via SQL:
```sql
UPDATE auth.users
SET raw_user_meta_data = raw_user_meta_data - 'role'
WHERE email = 'oldadmin@biust.ac.bw';
```

### Listing All Admins

**Email-based:**
Check your `.env.local` file:
```bash
cat .env.local | grep ADMIN_EMAILS
```

**Role-based:**

Via SQL:
```sql
SELECT 
  id,
  email,
  created_at,
  last_sign_in_at,
  raw_user_meta_data->>'role' as role
FROM auth.users
WHERE raw_user_meta_data->>'role' = 'admin'
ORDER BY email;
```

## Testing Admin Access

### 1. Sign in as an admin

1. Go to `/login`
2. Sign in with an admin email
3. You should be redirected to the home page

### 2. Check for Upload button

- Look in the sidebar
- You should see an **Upload** button between Browse and other navigation items
- If you don't see it, you're not recognized as an admin

### 3. Try uploading a document

1. Click **Upload**
2. Select a file
3. Fill in the form:
   - Module code: `COMP 101`
   - Title: `Test Upload`
   - Category: `exam`
   - Year: `2024`
4. Click **Upload**
5. If successful, you'll see a success toast
6. If unsuccessful, you'll see an error message indicating the problem

### 4. Verify in database

Check that the document was created:

```sql
SELECT d.*, c.code 
FROM documents d
JOIN courses c ON d.course_id = c.id
ORDER BY d.created_at DESC
LIMIT 5;
```

## Troubleshooting

### "You do not have permission to upload documents"

**Possible causes:**

1. **Email not in ADMIN_EMAILS**
   - Check `.env.local` for typos
   - Ensure the email matches exactly (case-insensitive)
   - Restart the dev server after changes

2. **No admin role in metadata**
   - Check user metadata in Supabase Dashboard
   - Ensure JSON is valid: `{"role": "admin"}`
   - Not `{role: admin}` or `{"role": Admin}`

3. **Using wrong email**
   - Verify which email you're signed in with
   - Check your profile or sign out and sign in again

4. **Supabase not configured**
   - Ensure `.env.local` has valid Supabase credentials
   - Check that SUPABASE_SERVICE_ROLE_KEY is set

### Upload button doesn't appear

The upload button is controlled client-side, but admin check happens server-side. You might see the button but still can't upload. This is expected behavior - the button is visible to all authenticated users, but the upload action enforces admin permissions.

### Changes not taking effect

**For email-based admins:**
- You MUST restart the dev server after changing `.env.local`
- Run: `pnpm dev`

**For role-based admins:**
- Changes are immediate
- User might need to sign out and sign in again
- Check that the browser isn't caching the old session

### "No subject with prefix X exists yet"

This means the database hasn't been seeded with subjects. Run:

```bash
pnpm seed
```

## Security Best Practices

### 1. Use Service Role Key Carefully

The `SUPABASE_SERVICE_ROLE_KEY` bypasses Row Level Security. 

**✅ DO:**
- Keep it in `.env.local` (never commit)
- Only use it in server-side code
- Rotate it periodically

**❌ DON'T:**
- Expose it to the client
- Share it publicly
- Hardcode it in source files

### 2. Prefer Role-based in Production

For production deployments:
- Use role-based admin management
- Keep `ADMIN_EMAILS` empty or minimal
- Manage admins through Supabase Dashboard

### 3. Monitor Admin Activity

Consider adding logging for admin actions:

```typescript
// In upload action
console.log(`Admin ${user.email} uploaded ${file.name} to ${moduleCode}`);
```

Or use Supabase's built-in logging/audit features.

### 4. Limit Admin Permissions

Currently admins can:
- Upload documents
- Create courses (if they don't exist)

Consider adding more granular permissions if needed:
- `role: 'admin'` - full permissions
- `role: 'moderator'` - upload only
- `role: 'viewer'` - download only

### 5. Regular Audits

Periodically review your admin list:

```sql
-- Check admin users and their last activity
SELECT 
  email,
  created_at,
  last_sign_in_at,
  raw_user_meta_data->>'role' as role
FROM auth.users
WHERE raw_user_meta_data->>'role' = 'admin'
ORDER BY last_sign_in_at DESC NULLS LAST;
```

Remove admins who are no longer active or have left the organization.

## Advanced: Building an Admin Management UI

If you want to build an admin panel to manage admins:

1. **Create an admin-only page:**
   - `/app/admin/users/page.tsx`

2. **Fetch users:**
   ```typescript
   // This requires service-role access
   const { data: users } = await supabase.auth.admin.listUsers();
   ```

3. **Update user metadata:**
   ```typescript
   await supabase.auth.admin.updateUserById(userId, {
     user_metadata: { role: 'admin' }
   });
   ```

4. **Protect the route:**
   - Check that current user is admin
   - Return 403 if not

**Note:** This requires additional security considerations and is beyond the scope of this guide.

## Summary

**Quick Start:**
1. Add your email to `ADMIN_EMAILS` in `.env.local`
2. Restart the dev server
3. Sign in and start uploading

**Production:**
1. Set `role: 'admin'` in user metadata via Supabase Dashboard
2. Remove or minimize `ADMIN_EMAILS`
3. Manage admins through Supabase Dashboard going forward

**Need Help?**
- Check the main [README.md](./README.md)
- Review the [upload action](./app/actions/upload.ts) source code
- Open an issue on GitHub

---

*Last updated: 2026-09-14*
