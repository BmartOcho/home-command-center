# Home Command Center - Setup Guide

Complete guide to set up and deploy the Home Command Center app.

## Prerequisites

- Node.js 18+ and npm
- Supabase account (free tier works)
- Resend account (free tier for testing)
- Vercel account (for deployment)
- Git

## Step 1: Clone & Install

```bash
# Navigate to project directory
cd home-command-center

# Install dependencies
npm install
```

## Step 2: Set Up Supabase Database

1. Create a new project at https://supabase.com
2. Go to SQL Editor
3. Run the schema in `supabase/schema.sql`:
   - Copy entire contents
   - Paste into Supabase SQL Editor
   - Click "Run"

This creates all tables, indexes, and policies automatically.

### Verify Tables Created

In Supabase dashboard, check:
- `users` (pre-populated with 3 users)
- `projects`
- `project_approvals`
- `costco_submissions`
- `costco_items`
- `pt_reminders`
- `pt_sessions`
- `email_logs`

## Step 3: Configure Environment Variables

1. Copy `.env.local.example` to `.env.local`:

```bash
cp .env.local.example .env.local
```

2. Fill in values:

### Supabase Config

From Supabase Project Settings → API:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Resend Config

Get API key from https://resend.com/api-keys:

```
RESEND_API_KEY=re_xxxxxxxxxxxxx
```

### App Config

```
NEXT_PUBLIC_APP_PIN=1234
NEXT_PUBLIC_APP_NAME=Home Command Center
ADMIN_EMAIL=benjamin@example.com
```

**Security Note:** Change PIN from default `1234` to something secure!

## Step 4: Test Locally

```bash
# Start development server
npm run dev

# Open browser to http://localhost:3000
```

Login with:
- Name: Any of (Benjamin, Wife, Father-in-law)
- PIN: 1234

Test all three modules:
1. **Projects**: Create and approve a project
2. **Costco**: Submit a grocery request
3. **PT**: Add an exercise and log a session

## Step 5: Deploy to Vercel

### Option A: Using Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Select options:
# - Link to existing project or create new
# - Set environment variables when prompted
```

### Option B: Connect GitHub to Vercel

1. Push repo to GitHub
2. Go to vercel.com
3. Click "New Project"
4. Import from Git
5. Add environment variables in Settings → Environment Variables
6. Deploy

### Set Environment Variables in Vercel

In Vercel dashboard → Settings → Environment Variables, add:

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
RESEND_API_KEY
NEXT_PUBLIC_APP_PIN
ADMIN_EMAIL
```

## Step 6: Enable RLS Policies (Optional but Recommended)

All RLS policies are created by the schema. They allow authenticated users to access data with PIN verification.

To modify permissions:
1. Go to Supabase → Authentication → Policies
2. Edit as needed (currently all users can access all data)

## Features Overview

### 🏠 Project Manager Dashboard
- Create home projects with deadlines
- Approve/schedule/reject projects
- Prevent timeline overlaps
- Download calendar (.ics) for Outlook integration
- Track estimated costs

### 🛒 Costco Submission Form
- Submit grocery requests with quantities
- Track submission history
- Notes field for special requests
- Item frequency suggestions

### 💪 PT Reminder & Tracker
- Add physical therapy exercises
- Log daily sessions
- Track completion progress
- Set frequency and reps/sets

### 👥 Multi-User Access
- 3 users with equal editing rights
- Simple PIN authentication
- Shared data access
- No login persistence between sessions

### 📧 Email Notifications
- Project approval notifications via Resend
- Costco submission confirmations
- PT reminder emails
- Fully integrated

### 📅 Calendar Integration
- Generate .ics files for Outlook/Google Calendar
- One-click download from Projects page
- Compatible with all calendar apps

## Troubleshooting

### "Cannot find module" error

```bash
npm install
npm run build
```

### Supabase connection failed

- Verify NEXT_PUBLIC_SUPABASE_URL is correct
- Check NEXT_PUBLIC_SUPABASE_ANON_KEY matches
- Test in Supabase SQL Editor that tables exist

### Email not sending

- Verify RESEND_API_KEY is correct
- Check Resend dashboard for API key status
- Verify recipient email format

### Projects overlap error

The app prevents scheduling projects that overlap on the timeline. Check:
- Start date is before end date
- No other projects scheduled during those dates

## Development

### Project Structure

```
home-command-center/
├── pages/
│   ├── _app.tsx          # App wrapper
│   ├── _document.tsx     # HTML shell
│   ├── index.tsx         # Login
│   ├── dashboard.tsx     # Projects
│   ├── costco.tsx        # Costco form
│   ├── pt.tsx            # PT tracker
│   └── api/
│       ├── auth/         # Authentication
│       ├── projects/     # Project CRUD
│       ├── costco/       # Costco CRUD
│       ├── pt/           # PT CRUD
│       ├── calendar/     # ICS generation
│       └── email/        # Email sending
├── components/
│   ├── Layout.tsx        # Main layout
│   ├── Login.tsx         # Auth form
│   ├── ProjectManager.tsx # Projects module
│   ├── CostcoForm.tsx    # Costco module
│   └── PTTracker.tsx     # PT module
├── lib/
│   ├── supabase.ts       # Supabase client
│   ├── auth.ts           # PIN auth utils
│   └── calendar.ts       # ICS generation
├── styles/
│   └── globals.css       # Tailwind styles
└── supabase/
    └── schema.sql        # Database schema
```

### Adding New Features

1. **API Routes**: Create new file in `pages/api/`
2. **Components**: Create in `components/`
3. **Utilities**: Add to `lib/`
4. **Database**: Run migrations in Supabase SQL Editor

### Building for Production

```bash
npm run build
npm start
```

## Security Notes

⚠️ **Important:**

1. **Change default PIN** from `1234` before production
2. **Use strong Resend API keys** - don't share
3. **Verify Supabase RLS policies** match your needs
4. **Enable HTTPS** in production (Vercel does this)
5. **Rotate Supabase keys** periodically
6. **Audit user access** in Supabase logs

## Support & Customization

### Change Authentication

To move beyond PIN-based auth, replace `lib/auth.ts` with:
- Email verification
- Third-party OAuth (Google, GitHub)
- Magic links

### Customize Styling

Edit `tailwind.config.js` and `styles/globals.css` to:
- Change colors
- Add custom fonts
- Modify spacing/sizing

### Add More Users

Users are auto-created on first login. Just provide PIN to new users.

### Extend Database

Edit `supabase/schema.sql` to add:
- New tables
- Additional fields
- Custom functions
- Custom triggers

## Deployment Checklist

- [ ] Change APP_PIN to secure value
- [ ] Set all environment variables
- [ ] Test all three modules locally
- [ ] Run `npm run build` successfully
- [ ] Push to GitHub (if using)
- [ ] Deploy to Vercel
- [ ] Test on Vercel URL
- [ ] Update ADMIN_EMAIL
- [ ] Review Supabase backups

## Next Steps

1. ✅ Follow all setup steps above
2. ✅ Test locally at http://localhost:3000
3. ✅ Deploy to Vercel
4. ✅ Share PIN with users
5. ✅ Start managing home projects!

## Questions?

Refer to:
- Supabase docs: https://supabase.com/docs
- Next.js docs: https://nextjs.org/docs
- Resend docs: https://resend.com/docs
- Tailwind docs: https://tailwindcss.com/docs
