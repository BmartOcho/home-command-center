# 🏠 Home Command Center

A modern, collaborative home management app for Benjamin, his wife, and father-in-law. Manage projects, groceries, and physical therapy all in one place.

## Features

### 📋 Project Manager Dashboard
- Create and schedule home projects with deadlines and scope
- Approve/schedule projects to prevent timeline conflicts
- Estimate and track project costs
- Download project timeline as .ics calendar file for Outlook integration
- Full approval workflow with project history

### 🛒 Costco Submission Form
- Submit grocery requests with quantities and notes
- View submission history
- Track frequently requested items
- Multi-user grocery coordination

### 💪 PT Reminder & Tracker
- Add physical therapy exercises with reps/sets
- Log daily sessions with completion tracking
- Set exercise frequency and descriptions
- View daily progress dashboard
- Mobile-friendly interface

### 👥 Collaborative Access
- All three users have equal edit rights
- Simple PIN-based authentication
- Shared data visibility
- Clean, functional UI (not fancy)

### 📧 Notifications
- Email confirmations via Resend
- Project approval notifications
- Fully integrated email system

### 📅 Calendar Integration
- One-click .ics file download
- Compatible with Outlook, Google Calendar, Apple Calendar
- Project timelines in calendar apps

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Auth**: Simple PIN-based (no user login persistence)
- **Email**: Resend
- **Deployment**: Vercel
- **Calendar**: ICS file generation

## Quick Start

### 1. Prerequisites
- Node.js 18+
- Supabase account
- Resend account
- Vercel account (optional, for hosting)

### 2. Setup
```bash
# Clone repo
git clone <repo-url>
cd home-command-center

# Install dependencies
npm install

# Create .env.local with your API keys (see SETUP.md)
cp .env.local.example .env.local

# Run database schema
# Copy supabase/schema.sql and run in Supabase SQL Editor

# Start development
npm run dev
```

### 3. Login
- **URL**: http://localhost:3000
- **PIN**: 1234 (change in production!)
- **Names**: Benjamin, Wife, Father-in-law

### 4. Deploy
```bash
npm run build
vercel deploy
```

Full setup instructions: [SETUP.md](./SETUP.md)

## Project Structure

```
home-command-center/
├── pages/              # Next.js pages and API routes
├── components/         # React components
├── lib/               # Utilities (auth, calendar, supabase)
├── styles/            # Tailwind CSS
├── supabase/          # Database schema
├── SETUP.md           # Setup guide
└── README.md          # This file
```

## Key Files

- **Components**:
  - `components/Login.tsx` - PIN authentication
  - `components/ProjectManager.tsx` - Project dashboard
  - `components/CostcoForm.tsx` - Grocery submissions
  - `components/PTTracker.tsx` - Exercise tracking

- **API**:
  - `pages/api/auth/` - PIN verification
  - `pages/api/projects/` - CRUD for projects
  - `pages/api/costco/` - Grocery submissions
  - `pages/api/pt/` - Exercise management
  - `pages/api/calendar/` - ICS generation
  - `pages/api/email/` - Email notifications

- **Database**: `supabase/schema.sql` - Full schema

## Configuration

### Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# Resend
RESEND_API_KEY=...

# App
NEXT_PUBLIC_APP_PIN=1234
ADMIN_EMAIL=benjamin@example.com
```

See `.env.local.example` for full list.

## Database

All users:
- **Benjamin** (Admin)
- **Wife** (User)
- **Father-in-law** (User)

Share PIN with all users. First login creates user in database.

### Tables
- `users` - User accounts
- `projects` - Home projects
- `project_approvals` - Approval history
- `costco_submissions` - Grocery requests
- `pt_reminders` - Exercise definitions
- `pt_sessions` - Workout logs

## Security

⚠️ **Before Production**:
1. Change `NEXT_PUBLIC_APP_PIN` from `1234`
2. Use strong API keys
3. Enable HTTPS (Vercel handles this)
4. Review Supabase RLS policies
5. Set up backups

## Customization

### Add Users
Users are auto-created on first PIN login. No signup needed.

### Change Styling
Edit `tailwind.config.js` and `styles/globals.css`

### Modify Database
Update `supabase/schema.sql` and run in Supabase

### Add Features
1. Create API route in `pages/api/`
2. Add component in `components/`
3. Create page in `pages/`

## Troubleshooting

**Supabase connection failed**
- Verify URL and keys in `.env.local`
- Check tables exist in Supabase dashboard

**Email not sending**
- Verify RESEND_API_KEY is valid
- Check Resend dashboard for API status

**Projects can't be scheduled**
- Check for timeline overlaps
- End date must be after start date

See [SETUP.md](./SETUP.md) for more troubleshooting.

## Deployment

### Vercel (Recommended)

```bash
npm run build
vercel deploy
```

Add environment variables in Vercel dashboard.

### Docker / Self-Hosted

```bash
npm run build
npm start
```

## Contributing

This is a personal project for family use. Customizations welcome!

## License

MIT

## Support

- Supabase Docs: https://supabase.com/docs
- Next.js Docs: https://nextjs.org/docs
- Resend Docs: https://resend.com/docs

---

Built with ❤️ for home organization
