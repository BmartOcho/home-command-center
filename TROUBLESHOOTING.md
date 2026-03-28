# Troubleshooting Guide

Solutions for common issues with Home Command Center.

## Installation & Setup

### "npm: command not found"

**Cause:** Node.js not installed

**Solution:**
1. Download Node.js 18+ from https://nodejs.org
2. Install and restart terminal
3. Verify: `node --version`

### "Cannot find module '@supabase/supabase-js'"

**Cause:** Dependencies not installed

**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install
```

### ".env.local file not found"

**Cause:** Environment file missing

**Solution:**
```bash
cp .env.local.example .env.local
# Edit .env.local with your values
```

### "Missing environment variables"

**Cause:** Values not set in .env.local

**Solution:**
1. Open `.env.local`
2. Fill in all required variables:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
   RESEND_API_KEY=re_xxxxx
   NEXT_PUBLIC_APP_PIN=1234
   ```
3. Save and restart dev server: `npm run dev`

---

## Database Connection Issues

### "Cannot connect to Supabase"

**Cause:** Invalid URL or network issue

**Solution:**
1. Verify `NEXT_PUBLIC_SUPABASE_URL` in `.env.local`
   - Should look like: `https://abc123def456.supabase.co`
   - Copy from Supabase → Settings → API
2. Check internet connection
3. Verify Supabase project is running:
   - Go to https://supabase.com/dashboard
   - Check project status

### "Auth error: Invalid API key"

**Cause:** Wrong or expired API key

**Solution:**
1. Go to Supabase Dashboard
2. Select your project
3. Go to Settings → API
4. Copy fresh keys:
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` → Copy "anon public" key
   - `SUPABASE_SERVICE_ROLE_KEY` → Copy "service_role" secret
5. Update `.env.local`
6. Restart dev server

### "Tables don't exist"

**Cause:** Database schema not run

**Solution:**
1. Go to Supabase Dashboard
2. Select your project
3. Go to SQL Editor
4. Create new query
5. Copy entire contents of `supabase/schema.sql`
6. Paste into SQL Editor
7. Click **Run**
8. Wait for "Success" message
9. Verify tables exist:
   - Go to Database → Tables
   - Should see: users, projects, costco_submissions, pt_reminders, etc.

### "RLS policy error"

**Cause:** Row-level security not configured

**Solution:**
RLS policies are created automatically by the schema. If missing:

1. Run schema again (see above)
2. Or manually verify in Supabase:
   - Go to Database → Tables
   - Select each table
   - Check "RLS" tab

---

## Authentication Issues

### "Invalid PIN"

**Cause:** Wrong PIN or not set correctly

**Solution:**
1. Check default PIN in `.env.local`:
   ```
   NEXT_PUBLIC_APP_PIN=1234
   ```
2. Verify you're using correct PIN
3. If changed PIN, verify new value is set

### "User not created after login"

**Cause:** Database permissions or table missing

**Solution:**
1. Verify `users` table exists:
   - Go to Supabase Dashboard
   - Database → Tables → users
2. Check RLS policies allow insert:
   - Should see policy "Users can insert projects"
3. Try manually creating user in SQL:
   ```sql
   INSERT INTO users (name, email, role)
   VALUES ('Benjamin', 'benjamin@home.local', 'admin');
   ```

### "Session doesn't persist"

**Cause:** localStorage not working or cleared

**Solution:**
1. Check browser localStorage is enabled
2. Verify browser developer tools → Application → Local Storage
3. Key should be: `app_auth`
4. Logout and login again

---

## Frontend Issues

### "Blank screen after login"

**Cause:** JavaScript error or routing issue

**Solution:**
1. Open browser DevTools (F12)
2. Check Console tab for errors
3. If see TypeScript error:
   ```bash
   npm run type-check
   ```
4. Fix errors shown
5. Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)

### "Buttons not working"

**Cause:** JavaScript event listeners not attached

**Solution:**
1. Check browser console for errors
2. Verify npm build successful: `npm run build`
3. Clear cache:
   ```bash
   rm -rf .next
   npm run dev
   ```

### "Page loading forever"

**Cause:** API request hanging

**Solution:**
1. Open DevTools → Network tab
2. Look for requests hanging (stalled)
3. Check if request URL is correct
4. Verify API endpoint exists in `pages/api/`
5. Check server logs in terminal

### "Styling looks broken"

**Cause:** Tailwind CSS not compiled

**Solution:**
1. Verify `postcss.config.js` exists
2. Verify `tailwind.config.js` exists
3. Restart dev server: `npm run dev`
4. Hard refresh browser: Ctrl+Shift+R
5. Check `styles/globals.css` is imported in `_app.tsx`

---

## API Issues

### "API request returns 404"

**Cause:** Endpoint doesn't exist

**Solution:**
1. Check URL is correct
2. Verify file exists: `pages/api/projects/index.ts`
3. File name must be lowercase
4. Restart dev server after file changes

### "CORS error in browser"

**Cause:** Cross-origin request blocked

**Solution:**
1. Check API is served from same domain in production
2. Vercel doesn't require CORS headers for same-domain
3. If calling from different origin, add to `next.config.js`:
   ```javascript
   headers: async () => [{
     source: '/api/:path*',
     headers: [
       { key: 'Access-Control-Allow-Credentials', value: 'true' },
       { key: 'Access-Control-Allow-Origin', value: '*' },
     ],
   }],
   ```

### "POST request returns 405 Method not allowed"

**Cause:** Handler doesn't support method

**Solution:**
Check `pages/api/endpoint.ts` includes handler:

```typescript
if (req.method === 'POST') {
  // handle POST
} else {
  res.status(405).json({ message: 'Method not allowed' });
}
```

### "Database query returns empty result"

**Cause:** No data or incorrect query

**Solution:**
1. Check data exists in Supabase:
   - Go to Database → Tables → projects
   - Should see rows
2. Check query filters in API:
   ```typescript
   const { data } = await supabase
     .from('projects')
     .select('*')
     .eq('status', 'pending'); // This filter might exclude your data
   ```
3. Remove filters temporarily to debug

---

## Email Issues

### "Email not sending"

**Cause:** Invalid API key or Resend not configured

**Solution:**
1. Verify `RESEND_API_KEY` in `.env.local`
2. Check key is active in Resend:
   - Go to https://resend.com/api-keys
   - Key should be marked "Active"
3. Check email recipient is valid
4. Look for errors in server logs
5. Check Resend dashboard for bounce/failure status

### "Email sent but not received"

**Cause:** Delivery issue or spam filter

**Solution:**
1. Check spam/junk folder
2. Verify recipient email in database:
   ```sql
   SELECT * FROM email_logs ORDER BY sent_at DESC LIMIT 5;
   ```
3. Check email status in Resend dashboard:
   - Activity tab shows each email
   - Look for bounce or bounce reason
4. Verify ADMIN_EMAIL is set in `.env.local`

### "Email template looks broken"

**Cause:** HTML rendering issue

**Solution:**
1. Check HTML in `pages/api/email/send.ts`
2. Test email client compatibility:
   - Outlook, Gmail, Apple Mail, etc.
3. Simplify HTML (remove complex styling)
4. Use inline CSS only:
   ```html
   <p style="color: blue;">Text</p>
   ```

---

## Calendar Issues

### "Can't download calendar file"

**Cause:** API error or browser issue

**Solution:**
1. Check /api/calendar/generate is working:
   ```bash
   curl http://localhost:3000/api/calendar/generate
   ```
2. Verify projects exist in database
3. Check browser allows downloads
4. Try different browser

### "Calendar file won't open in Outlook"

**Cause:** Invalid ICS format

**Solution:**
1. Check ICS generation in `lib/calendar.ts`
2. Verify file has proper structure:
   ```
   BEGIN:VCALENDAR
   VERSION:2.0
   ...
   BEGIN:VEVENT
   ...
   END:VEVENT
   END:VCALENDAR
   ```
3. Try opening with text editor first
4. Check for special characters

---

## Performance Issues

### "App is slow"

**Cause:** Large dataset or unoptimized queries

**Solution:**
1. Check network tab in DevTools
2. If API slow:
   - Verify Supabase project is running
   - Check for slow queries: Supabase → Logs
   - Add database indexes (already in schema)
3. If page slow:
   - Check for large components
   - Use React DevTools Profiler
   - Reduce re-renders

### "High memory usage"

**Cause:** Memory leak or large state

**Solution:**
1. Check for infinite loops
2. Verify useEffect cleanup:
   ```typescript
   useEffect(() => {
     // ...
     return () => {
       // cleanup here
     };
   }, []);
   ```
3. Check for circular dependencies
4. Use DevTools memory profiler

---

## Deployment Issues

### "Build fails on Vercel"

**Cause:** Missing environment variables or build error

**Solution:**
1. Check build logs in Vercel dashboard
2. Verify all environment variables are set:
   - Settings → Environment Variables
   - Should have all keys from `.env.local`
3. Test build locally:
   ```bash
   npm run build
   ```
4. Check for TypeScript errors:
   ```bash
   npm run type-check
   ```

### "Works locally but not on Vercel"

**Cause:** Environment differences

**Solution:**
1. Verify all env vars set in Vercel
2. Check production env vars have correct values:
   ```bash
   vercel env list --production
   ```
3. Test with production env vars locally:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=... npm run build
   ```

### "API returns 500 on Vercel"

**Cause:** API error in production

**Solution:**
1. Check Vercel function logs:
   - Vercel Dashboard → Project → Deployments → Logs
2. Verify API keys in Vercel settings
3. Check Supabase project is not rate-limited
4. Look for unhandled errors in code

---

## Data Issues

### "Project overlap error but no overlap"

**Cause:** Date comparison issue

**Solution:**
1. Check date format is YYYY-MM-DD
2. Verify start_date < end_date
3. Manually query database:
   ```sql
   SELECT * FROM projects WHERE status != 'cancelled' ORDER BY start_date;
   ```
4. Check for timezone issues

### "Data shows for one user but not another"

**Cause:** RLS policy or filter issue

**Solution:**
1. Check RLS policies allow visibility:
   - Database → Table → RLS
   - Should allow SELECT for all users
2. Check API query doesn't filter by user_id when shouldn't
3. Verify user exists in users table

### "Can't edit data"

**Cause:** RLS policy prevents update

**Solution:**
1. Check RLS policy allows update
2. Verify user_id matches row
3. Check API query has correct WHERE clause
4. Try from SQL editor directly:
   ```sql
   UPDATE projects SET status = 'approved' WHERE id = '...';
   ```

---

## Browser-Specific Issues

### "Works in Chrome but not Firefox"

**Cause:** Browser compatibility

**Solution:**
1. Check for JavaScript features only in Chrome:
   - localStorage - supported in all
   - fetch - supported in all
   - ES6+ - check browser compatibility
2. Check for CSS issues:
   - Tailwind CSS is modern
   - Verify browser version supports

### "Mobile site looks broken"

**Cause:** Responsive design issue

**Solution:**
1. Check viewport meta tag in `_document.tsx`
2. Verify Tailwind responsive classes:
   ```html
   <div className="text-sm sm:text-base md:text-lg">
   ```
3. Test in DevTools device emulation
4. Check form inputs are touch-friendly

---

## Getting Help

If still stuck:

1. **Check logs:**
   - Browser console: F12
   - Server terminal: npm run dev output
   - Supabase logs: Database → Logs
   - Vercel logs: Project → Logs

2. **Search docs:**
   - Supabase: https://supabase.com/docs
   - Next.js: https://nextjs.org/docs
   - Resend: https://resend.com/docs
   - Tailwind: https://tailwindcss.com/docs

3. **Try minimal reproduction:**
   - Create simple test case
   - Remove unnecessary code
   - Focus on the problem

4. **Clear cache & restart:**
   ```bash
   rm -rf .next node_modules
   npm install
   npm run dev
   ```

---

## Common Error Messages

### "TypeError: Cannot read property 'data' of undefined"

**Cause:** API response doesn't have expected structure

**Solution:**
```typescript
const data = response.json();
// Check data structure
console.log(data); // Should have { success, data }
if (data.success && data.data) {
  // ...
}
```

### "SyntaxError: Unexpected token <"

**Cause:** API returning HTML error page instead of JSON

**Solution:**
1. Check API endpoint exists
2. Verify endpoint is in `pages/api/` folder
3. Restart dev server

### "PostgreSQL error: permission denied"

**Cause:** RLS policy or insufficient permissions

**Solution:**
1. Run schema again to reset RLS
2. Check user role in users table
3. Verify Supabase API key is correct

---

For more help, see:
- SETUP.md - Initial setup
- API.md - API reference
- ARCHITECTURE.md - System design
