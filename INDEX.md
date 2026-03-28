# Documentation Index

Quick reference to all documentation files in Home Command Center.

## 📖 Getting Started

| Document | Purpose | Read Time |
|----------|---------|-----------|
| [README.md](./README.md) | Project overview, features, tech stack | 5 min |
| [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) | Complete project summary, stats, structure | 10 min |
| [QUICKSTART.sh](./QUICKSTART.sh) | Automated setup script | N/A |

## 🚀 Setup & Installation

| Document | Purpose | Read Time |
|----------|---------|-----------|
| [SETUP.md](./SETUP.md) | Complete setup guide (step-by-step) | 20 min |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Vercel deployment guide | 15 min |
| [.env.local.example](./.env.local.example) | Environment variables template | 2 min |

## 📚 Reference Documentation

| Document | Purpose | Read Time |
|----------|---------|-----------|
| [API.md](./API.md) | Complete API reference & endpoints | 20 min |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System design & technical deep-dive | 25 min |
| [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) | Common issues & solutions | 20 min |

## 🏗️ Project Structure

```
Docs for reading:
├── README.md
├── PROJECT_SUMMARY.md
├── SETUP.md
├── DEPLOYMENT.md
├── API.md
├── ARCHITECTURE.md
├── TROUBLESHOOTING.md
└── INDEX.md (this file)

Code structure:
├── pages/              (React pages + API routes)
├── components/         (React components)
├── lib/               (Utility functions)
├── styles/            (CSS)
├── supabase/          (Database schema)
└── config files       (Next.js, Tailwind, etc.)
```

## 📋 How to Use This Documentation

### I'm brand new, where do I start?

1. Read **README.md** (5 min) - Understand what the app does
2. Read **SETUP.md** (20 min) - Follow the step-by-step guide
3. Run locally: `npm run dev`
4. Reference **TROUBLESHOOTING.md** if issues

### I want to understand the architecture

1. Read **PROJECT_SUMMARY.md** - Overview
2. Read **ARCHITECTURE.md** - Deep technical dive
3. Explore `pages/` and `components/` folders

### I want to deploy to production

1. Read **SETUP.md** - Ensure local setup works
2. Read **DEPLOYMENT.md** - Step-by-step Vercel deployment
3. Follow deployment checklist
4. Test on production URL

### I'm getting an error

1. Check **TROUBLESHOOTING.md** - Common issues & solutions
2. Check **API.md** - API reference if API issue
3. Check server logs in terminal
4. Check browser console (F12)

### I want to add a new feature

1. Read **ARCHITECTURE.md** - Understand system design
2. Read **API.md** - Understand API patterns
3. Create new API route in `pages/api/`
4. Create new component in `components/`
5. Create new page in `pages/`

### I want to understand a specific module

**Projects Dashboard:**
- Component: `components/ProjectManager.tsx`
- API: `pages/api/projects/`
- Database: See `supabase/schema.sql` → projects table
- Reference: **API.md** → Project Endpoints section

**Costco Form:**
- Component: `components/CostcoForm.tsx`
- API: `pages/api/costco/`
- Database: See `supabase/schema.sql` → costco_submissions table
- Reference: **API.md** → Costco Endpoints section

**PT Tracker:**
- Component: `components/PTTracker.tsx`
- API: `pages/api/pt/`
- Database: See `supabase/schema.sql` → pt_reminders, pt_sessions tables
- Reference: **API.md** → PT Endpoints section

## 🔍 Quick Lookup

### Finding Information

**"How do I...?"**

| Question | Document | Section |
|----------|----------|---------|
| Set up the project? | SETUP.md | Step 1-6 |
| Deploy to Vercel? | DEPLOYMENT.md | Option 1 or 2 |
| Use the API? | API.md | Specific endpoint |
| Understand the system? | ARCHITECTURE.md | System Overview |
| Fix an error? | TROUBLESHOOTING.md | Error message |
| Change colors? | ARCHITECTURE.md | Customization |
| Add a user? | API.md | Authentication Endpoints |

**"Where is the...?"**

| Item | Location | Reference |
|------|----------|-----------|
| Login component | components/Login.tsx | README.md |
| Project creation API | pages/api/projects/index.ts | API.md → POST /projects |
| Database schema | supabase/schema.sql | ARCHITECTURE.md |
| Styling | styles/globals.css | SETUP.md |
| Environment config | .env.local.example | SETUP.md → Step 3 |
| Deployment config | vercel.json | DEPLOYMENT.md |

## 📖 Reading Guide by Role

### For Project Manager / Product Owner

1. **README.md** - Feature overview
2. **PROJECT_SUMMARY.md** - What's included
3. **DEPLOYMENT.md** - How to deploy

### For Frontend Developer

1. **SETUP.md** - Get running locally
2. **ARCHITECTURE.md** - Component structure
3. `components/` folder - See how components work
4. **TROUBLESHOOTING.md** - Debug issues

### For Backend Developer

1. **SETUP.md** - Database setup
2. **API.md** - All endpoints
3. **ARCHITECTURE.md** - System design
4. `pages/api/` folder - See API routes
5. `supabase/schema.sql` - Database schema

### For DevOps / Deployment

1. **DEPLOYMENT.md** - Vercel setup
2. **TROUBLESHOOTING.md** - Deployment issues
3. `vercel.json` - Vercel configuration
4. **ARCHITECTURE.md** - Scaling section

### For Security Auditor

1. **ARCHITECTURE.md** - Security Architecture section
2. `supabase/schema.sql` - RLS policies
3. `pages/api/` - Validate input/output
4. **TROUBLESHOOTING.md** - Common vulnerabilities

## 🎯 Quick Reference

### Key Files & Locations

```
Authentication:
├── components/Login.tsx
├── lib/auth.ts
└── pages/api/auth/verify-pin.ts

Project Manager:
├── components/ProjectManager.tsx
├── pages/dashboard.tsx
├── pages/api/projects/
└── supabase/schema.sql → projects table

Costco Form:
├── components/CostcoForm.tsx
├── pages/costco.tsx
├── pages/api/costco/
└── supabase/schema.sql → costco_* tables

PT Tracker:
├── components/PTTracker.tsx
├── pages/pt.tsx
├── pages/api/pt/
└── supabase/schema.sql → pt_* tables

Calendar:
├── lib/calendar.ts
├── pages/api/calendar/generate.ts
└── (Generates .ics files)

Email:
├── pages/api/email/send.ts
└── (Uses Resend API)
```

### Key Commands

```bash
# Setup
npm install
cp .env.local.example .env.local

# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm run type-check      # Check TypeScript errors

# Deployment
vercel deploy           # Deploy to Vercel
vercel env list         # Check env variables
```

### Key URLs

```
Development:      http://localhost:3000
Production:       https://your-domain.vercel.app

API Base (dev):   http://localhost:3000/api
API Base (prod):  https://your-domain.vercel.app/api

Supabase:         https://supabase.com/dashboard
Vercel:           https://vercel.com/dashboard
Resend:           https://resend.com/dashboard
```

## 📊 Documentation Statistics

| Document | Size | Read Time | Lines |
|----------|------|-----------|-------|
| README.md | 5.3 KB | 5 min | 180 |
| PROJECT_SUMMARY.md | 13.7 KB | 10 min | 450 |
| SETUP.md | 7.4 KB | 20 min | 240 |
| DEPLOYMENT.md | 8.5 KB | 15 min | 280 |
| API.md | 9.2 KB | 20 min | 300 |
| ARCHITECTURE.md | 13.4 KB | 25 min | 440 |
| TROUBLESHOOTING.md | 12.6 KB | 20 min | 410 |
| **Total** | **70 KB** | **~2 hrs** | **2,300** |

## 🎓 Learning Path

### 30-Minute Quick Start
1. README.md (5 min)
2. SETUP.md → Step 1-4 (15 min)
3. Local testing (10 min)

### 2-Hour Deep Dive
1. PROJECT_SUMMARY.md (10 min)
2. SETUP.md (complete) (20 min)
3. ARCHITECTURE.md (25 min)
4. Local testing & exploration (40 min)
5. DEPLOYMENT.md (first 10 minutes) (10 min)

### Full Mastery (4-6 Hours)
1. Read all documentation top-to-bottom
2. Set up locally & explore code
3. Deploy to staging
4. Deploy to production
5. Customize as needed

## ✅ Checklist: Before Asking for Help

1. Have you read **SETUP.md**? ✓
2. Have you checked **TROUBLESHOOTING.md**? ✓
3. Have you checked browser console for errors? ✓
4. Have you checked terminal output? ✓
5. Have you verified environment variables? ✓
6. Have you searched the docs? ✓

If you answered yes to all, you're ready to ask for help!

## 📞 Getting Help

**If stuck:**
1. Check **TROUBLESHOOTING.md** for your error
2. Look for error message in docs
3. Check browser console (F12)
4. Check terminal output
5. Search Supabase/Next.js docs
6. Ask in relevant community

**Resources:**
- Supabase: https://supabase.com/docs
- Next.js: https://nextjs.org/docs
- Tailwind: https://tailwindcss.com/docs
- Resend: https://resend.com/docs
- Vercel: https://vercel.com/docs

## 🚀 Next Steps

**You're here, now what?**

1. **Newcomer?** → Start with **README.md**
2. **Getting started?** → Follow **SETUP.md**
3. **Stuck?** → Check **TROUBLESHOOTING.md**
4. **Need details?** → Read **API.md** or **ARCHITECTURE.md**
5. **Ready to deploy?** → Follow **DEPLOYMENT.md**

---

**Welcome to Home Command Center!** 🏠

This documentation is here to help you. Don't hesitate to dive in.
