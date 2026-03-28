# Deployment Guide - Vercel

Step-by-step guide to deploy Home Command Center to Vercel.

## Prerequisites

- ✅ Local setup complete (see SETUP.md)
- ✅ All tests passing locally
- ✅ GitHub account (for version control)
- ✅ Vercel account (free)
- ✅ Supabase project running
- ✅ Resend API key valid

## Option 1: Git + GitHub (Recommended)

### 1. Push to GitHub

```bash
# Initialize git (if not already)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Home Command Center"

# Add remote
git remote add origin https://github.com/YOUR_USERNAME/home-command-center.git

# Push to main branch
git branch -M main
git push -u origin main
```

### 2. Connect to Vercel

1. Go to https://vercel.com/dashboard
2. Click **New Project**
3. Select **Import Git Repository**
4. Paste GitHub URL: `https://github.com/YOUR_USERNAME/home-command-center`
5. Click **Import**

### 3. Configure Environment Variables

In Vercel Project Settings:

1. Go to **Settings** → **Environment Variables**
2. Add each variable (see list below)
3. Make sure "Environments" is set to "Production" for sensitive keys

### 4. Deploy

Click **Deploy** button. Vercel will:
1. Clone your repo
2. Install dependencies
3. Build Next.js
4. Deploy to Vercel CDN

Wait for deployment to complete (usually 2-3 minutes).

---

## Option 2: Vercel CLI

### 1. Install Vercel CLI

```bash
npm i -g vercel
```

### 2. Login

```bash
vercel login
```

Follow prompts to authenticate with Vercel account.

### 3. Deploy

From project directory:

```bash
vercel
```

Vercel will prompt:
- Scope: Select your account
- Project name: `home-command-center` (or custom)
- Directory: `.` (current)
- Settings: Leave defaults

### 4. Add Environment Variables

When prompted, click link to Vercel dashboard and add variables manually, OR add to `vercel.json`:

```json
{
  "env": {
    "NEXT_PUBLIC_SUPABASE_URL": "@supabase_url",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY": "@supabase_anon_key",
    "SUPABASE_SERVICE_ROLE_KEY": "@supabase_service_role_key",
    "RESEND_API_KEY": "@resend_api_key",
    "NEXT_PUBLIC_APP_PIN": "@app_pin",
    "ADMIN_EMAIL": "@admin_email"
  }
}
```

Then reference secrets in dashboard as `@variable_name`.

---

## Environment Variables

Add these in Vercel → Settings → Environment Variables:

### Required

| Variable | Value | Example |
|----------|-------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase URL | `https://xxxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key | `eyJhbGc...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role | `eyJhbGc...` |
| `RESEND_API_KEY` | Resend API key | `re_xxxxx` |

### Optional

| Variable | Default | Example |
|----------|---------|---------|
| `NEXT_PUBLIC_APP_PIN` | `1234` | `5678` |
| `NEXT_PUBLIC_APP_NAME` | `Home Command Center` | Custom name |
| `ADMIN_EMAIL` | None | `benjamin@example.com` |

⚠️ **Change PIN** from default before going live!

---

## Get API Keys

### Supabase Keys

1. Go to Supabase Dashboard
2. Select your project
3. Go to **Settings** → **API**
4. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role secret** → `SUPABASE_SERVICE_ROLE_KEY`

### Resend Key

1. Go to https://resend.com/api-keys
2. Create or copy existing key
3. Use as `RESEND_API_KEY`

---

## Post-Deployment Checks

### 1. Test Login

1. Go to your Vercel URL (e.g., `https://home-command-center.vercel.app`)
2. Login with:
   - Name: Benjamin
   - PIN: 1234 (or your PIN)
3. Should redirect to `/dashboard`

### 2. Test All Modules

- **Projects**: Create a project
- **Costco**: Submit grocery request
- **PT**: Add exercise and log session

### 3. Test Calendar Download

In Projects page, click **📅 Download Calendar** and verify .ics file downloads.

### 4. Test Email (if configured)

Create project and check admin email for notification.

---

## Database Backups

Supabase provides automatic daily backups.

To manually backup:

1. Go to Supabase → Backups
2. Click **Create backup**
3. Download SQL export

To restore:

1. Create new Supabase project
2. Go to SQL Editor
3. Paste backup SQL
4. Run

---

## Monitoring

### View Logs

In Vercel dashboard:

1. Select project
2. Go to **Logs** tab
3. See real-time build and runtime logs

### Monitor Database

In Supabase:

1. Go to **Database** → **Activity**
2. See all queries
3. Set up replication monitoring

### Monitor Email

In Resend:

1. Go to **Activity**
2. See all sent emails
3. Check bounce rates

---

## Custom Domain

### Add Domain to Vercel

1. Vercel Dashboard → Project Settings
2. Go to **Domains**
3. Click **Add**
4. Enter domain (e.g., `homecommandcenter.com`)
5. Follow DNS instructions

### DNS Configuration

Point your domain registrar to Vercel:

**A Record:**
```
1.1.1.1 → points to vercel
```

**CNAME Record:**
```
cname.vercel-dns.com
```

Vercel provides exact instructions in dashboard.

Takes 5-48 hours to propagate.

---

## SSL/TLS

Vercel automatically provisions SSL certificate (free).

- HTTPS enabled by default
- Auto-renews before expiration
- No action needed

---

## Scaling

### Database Connections

Supabase free tier supports ~100 concurrent connections. For more:

1. Go to Supabase → Billing
2. Upgrade to Pro ($25/mo)
3. Unlimited connections included

### API Rate Limiting

Add to `pages/api/[...].ts`:

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 100, // requests per window
});

export default limiter(handler);
```

### Email Volume

Resend free tier: 100 emails/day
Pro: 10,000+ emails/day

---

## Troubleshooting Deployment

### Build Fails

```bash
# Check build logs in Vercel
# Common issues:

# 1. Missing environment variable
# Solution: Add to Vercel settings

# 2. TypeScript error
npm run type-check # Check locally first

# 3. Dependency issue
rm -rf node_modules
npm install
npm run build
```

### API Not Working

1. Check environment variables in Vercel settings
2. Verify Supabase URL is correct
3. Test locally with production env vars:

```bash
NEXT_PUBLIC_SUPABASE_URL=... npm run build
```

### Database Not Connected

1. Verify `NEXT_PUBLIC_SUPABASE_URL` exists
2. Check Supabase project is running
3. Verify anon key has read/write permissions

### Email Not Sending

1. Check `RESEND_API_KEY` is set
2. Verify key is active in Resend dashboard
3. Check email spam folder
4. Review Resend activity logs

---

## Rollback

### Revert to Previous Version

In Vercel dashboard:

1. Go to **Deployments** tab
2. Find previous successful deployment
3. Click **... menu** → **Promote to Production**

Vercel keeps last 100 deployments.

### Revert in Git

```bash
# Find commit
git log --oneline

# Revert to previous
git revert COMMIT_HASH
git push origin main

# Vercel auto-redeploys
```

---

## Performance Optimization

### Image Optimization

Next.js automatically optimizes images. No action needed.

### Code Splitting

Next.js splits code per route. No action needed.

### Database Indexing

Already configured in `supabase/schema.sql`. Check:

```sql
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_created_by ON projects(created_by);
-- etc.
```

---

## Security Checklist

Before going live:

- [ ] Change `NEXT_PUBLIC_APP_PIN` from `1234`
- [ ] Verify all API keys are correct
- [ ] Enable Supabase RLS policies (already done)
- [ ] Set up HTTPS (automatic on Vercel)
- [ ] Disable default Supabase auth (if not using)
- [ ] Set custom domain (optional)
- [ ] Enable Vercel domain protection (optional)
- [ ] Review Supabase backups enabled
- [ ] Test email notifications
- [ ] Audit user access in database

---

## Maintenance

### Weekly

- Check Vercel logs for errors
- Review Supabase activity logs
- Test critical paths (login, project creation)

### Monthly

- Update dependencies: `npm update`
- Check Resend email volume
- Review database size in Supabase

### Quarterly

- Full backup of Supabase
- Security audit of API keys
- Performance review

---

## Support

- **Vercel Docs**: https://vercel.com/docs
- **Supabase Docs**: https://supabase.com/docs
- **Next.js Docs**: https://nextjs.org/docs
- **Resend Docs**: https://resend.com/docs

---

## Next Steps

✅ Deploy to Vercel
✅ Add custom domain (optional)
✅ Configure monitoring
✅ Share app URL with users
✅ Provide PIN to Benjamin, wife, FIL

Enjoy your Home Command Center! 🎉
