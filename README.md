# BIUST Insight 4.2

A modern, full-stack academic resource hub for BIUST (Botswana International University of Science and Technology). Search, browse, and share course materials like past papers, tests, notes, and assignments.

![Next.js](https://img.shields.io/badge/Next.js-16.0-black)
![React](https://img.shields.io/badge/React-19.2-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Supabase](https://img.shields.io/badge/Supabase-Latest-green)

## ✨ Features

- **🔍 Full-text Search**: Search across documents with intelligent categorization (Papers vs Questions)
- **📚 Course Catalog**: Browse organized by subject, prefix (COMP, MATH, ALSS, etc.)
- **📤 Upload Management**: Admin-only document uploads with automatic storage management
- **🔐 Authentication**: Secure authentication powered by Supabase Auth
- **📱 Responsive Design**: Beautiful UI that works on desktop and mobile
- **🎯 Smart Discover**: See recently added and trending documents
- **⚡ Fast**: Built with Next.js 16 App Router and React Server Components

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ or Bun
- A Supabase account ([Create one free](https://supabase.com))
- pnpm (recommended) or npm

### Installation

1. **Clone the repository**

```bash
git clone <your-repo-url>
cd biust-insight-project
```

2. **Install dependencies**

```bash
pnpm install
# or
npm install
```

3. **Set up Supabase**

   a. Create a new project at [supabase.com](https://supabase.com)
   
   b. Go to **Project Settings > API** and copy:
      - Project URL
      - `anon` public key
      - `service_role` secret key (⚠️ keep this secure!)

   c. Run the migration script:
      - Open **SQL Editor** in your Supabase dashboard
      - Copy the contents of `supabase/migrations/0001_init.sql`
      - Paste and run it

4. **Configure environment variables**

```bash
# Copy the example file
cp .env.example .env.local

# Edit .env.local with your values
```

Your `.env.local` should look like:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ADMIN_EMAILS=admin@biust.ac.bw,maintainer@example.com
DOWNLOAD_URL_EXPIRY=300
```

5. **Seed the database**

```bash
# Seed subjects and courses
pnpm seed

# Optional: Upload files from a folder
pnpm seed -- --upload ./path-to-pdfs

# Test before running (dry-run mode)
pnpm seed -- --dry-run --upload ./path-to-pdfs
```

6. **Run the development server**

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📖 Project Structure

```
biust-insight-project/
├── app/                      # Next.js App Router
│   ├── actions/              # Server actions
│   │   ├── catalog.ts        # Browse & subject data
│   │   ├── discover.ts       # Discover section data
│   │   ├── download.ts       # File downloads (signed URLs)
│   │   ├── search.ts         # Full-text search
│   │   └── upload.ts         # Document uploads
│   ├── auth/                 # Auth routes (callback, sign-out)
│   ├── browse/               # Browse page
│   ├── login/                # Login page
│   ├── error.tsx             # Global error boundary
│   ├── loading.tsx           # Global loading state
│   ├── not-found.tsx         # 404 page
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Home page
├── components/               # React components
│   ├── ui/                   # shadcn/ui components
│   ├── sidebar/              # Sidebar components
│   ├── AppSidebar.tsx        # Main navigation sidebar
│   ├── DiscoverSection.tsx   # Home discover section
│   ├── SearchBar.tsx         # Search interface
│   ├── SearchResults.tsx     # Search results display
│   └── UploadModal.tsx       # Upload dialog
├── lib/                      # Utilities
│   ├── types.ts              # TypeScript types
│   └── utils.ts              # Helper functions
├── utils/supabase/           # Supabase client utilities
│   ├── client.ts             # Client-side Supabase
│   ├── server.ts             # Server-side Supabase
│   ├── middleware.ts         # Auth middleware logic
│   └── env.ts                # Environment validation
├── scripts/                  # Database scripts
│   └── seed-supabase.mjs     # Seeding script
├── supabase/migrations/      # Database migrations
│   └── 0001_init.sql         # Initial schema
├── middleware.ts             # Route middleware
└── .env.local                # Environment variables (not in git)
```

## 🔑 Admin Setup

To upload documents, users must be designated as admins.

### Option 1: Email-based (Recommended for testing)

Add admin emails to `.env.local`:

```env
ADMIN_EMAILS=admin@biust.ac.bw,maintainer@example.com
```

### Option 2: Role-based (Production)

Set `role: 'admin'` in user metadata via Supabase Dashboard:

1. Go to **Authentication > Users**
2. Select a user
3. Scroll to **User Metadata** (raw JSON)
4. Add: `{"role": "admin"}`
5. Save

See [ADMIN_SETUP.md](./ADMIN_SETUP.md) for detailed instructions.

## 🗂️ Database Schema

### Tables

- **subjects**: Subject categories (Computer Science, Math, etc.)
- **courses**: Individual courses (ALSS 101, COMP 231, etc.)
- **documents**: Course materials (exams, notes, assignments, etc.)

### Storage

- **course-content** bucket: Private storage for uploaded files
- Access via signed URLs (default: 5 min expiry)

### Security

- Row Level Security (RLS) enabled on all tables
- Authenticated users can read
- Only admins can upload/modify

## 🔧 Available Scripts

```bash
# Development
pnpm dev          # Start dev server (port 3000)
pnpm build        # Build for production
pnpm start        # Start production server

# Database
pnpm seed         # Seed subjects & courses
pnpm seed -- --upload ./folder  # Bulk upload files
pnpm seed -- --dry-run          # Preview changes

# Code Quality
pnpm lint         # Run ESLint
```

## 🎨 Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org)
- **Styling**: [Tailwind CSS](https://tailwindcss.com)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com)
- **Database & Auth**: [Supabase](https://supabase.com)
- **Icons**: [Lucide React](https://lucide.dev)
- **Toast Notifications**: [Sonner](https://sonner.emilkowal.ski)

## 📝 Usage

### Searching

1. Use the search bar on the home page
2. Toggle between **Papers** (exams, supplementary) and **Questions** (tests, quizzes)
3. Search by document title, course code, or keywords
4. Click a result to download

### Browsing

1. Click **Browse** in the sidebar
2. Expand subject groups to see courses
3. Click a course to see all documents
4. Download directly from the list

### Uploading (Admin only)

1. Click **Upload** in the sidebar
2. Drag & drop or select a file
3. Enter:
   - Module code (e.g., `ALSS 101`)
   - Title (optional, defaults to filename)
   - Category (exam, test, notes, etc.)
   - Year (optional)
4. Click **Upload**

## 🔒 Security Notes

- Never commit `.env.local` to version control
- Keep `SUPABASE_SERVICE_ROLE_KEY` secret (server-side only)
- Supabase RLS policies enforce all access control
- File downloads use short-lived signed URLs

## 🐛 Troubleshooting

### "Supabase is not configured yet"

- Check `.env.local` exists and has valid keys
- Restart the dev server after changing `.env.local`

### "No subject with prefix X exists yet"

- Run `pnpm seed` to populate subjects
- Check the prefix matches a subject in `SUBJECTS` (scripts/seed-supabase.mjs)

### Upload fails with "permission denied"

- Verify your email is in `ADMIN_EMAILS` or user has `role: 'admin'` metadata
- Check storage bucket policies in Supabase Dashboard

### Search returns no results

- Ensure documents exist in the database
- Check RLS policies allow authenticated reads
- Verify full-text search index exists (migration should create it)

## 🚢 Deployment

### Vercel (Recommended)

1. Import the repository at [vercel.com/new](https://vercel.com/new).
2. Select the branch you deploy from (`new-arc` until it is merged into `main`).
3. Framework preset: **Next.js** (auto-detected). Build command `pnpm build`, install command `pnpm install`.
4. Add the environment variables from `.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_EMAILS`
   - `DOWNLOAD_URL_EXPIRY`
5. Deploy.
6. In Supabase, go to **Authentication → URL Configuration** and add:
   - Site URL: `https://<your-project>.vercel.app`
   - Redirect URLs: `https://<your-project>.vercel.app/auth/callback`
7. Run the migration and seed once against the production database:
   ```bash
   pnpm seed
   ```

Every push to the connected branch then deploys automatically.

### Other Platforms

Works on any platform supporting Next.js (Node.js 20.9+):
- Netlify
- Railway
- AWS Amplify
- Self-hosted with Node.js

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built for the BIUST community
- Powered by open-source technologies
- UI components from [shadcn/ui](https://ui.shadcn.com)

## 📧 Contact

For questions or support, contact the maintainers or open an issue on GitHub.

---

Made with ❤️ for BIUST students
