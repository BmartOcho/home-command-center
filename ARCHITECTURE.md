# Architecture & Design

Complete technical documentation for Home Command Center architecture.

## System Overview

```
┌─────────────┐
│   Browser   │
│  (React UI) │
└──────┬──────┘
       │ HTTP/HTTPS
       ▼
┌──────────────────────┐
│   Next.js Frontend   │
│  - Pages (React)     │
│  - Components        │
│  - Client Auth       │
└──────┬───────────────┘
       │ API Requests
       ▼
┌──────────────────────────────────────┐
│   Next.js API Routes (Backend)       │
│  - /api/auth/verify-pin              │
│  - /api/projects/                    │
│  - /api/costco/                      │
│  - /api/pt/                          │
│  - /api/calendar/                    │
│  - /api/email/                       │
└──────┬──────────────────────┬────────┘
       │                      │
       ▼                      ▼
   ┌────────────┐        ┌─────────┐
   │ Supabase   │        │ Resend  │
   │(PostgreSQL)│        │ (Email) │
   └────────────┘        └─────────┘
```

## Technology Stack

### Frontend

- **Next.js 14** - React framework with server-side rendering
- **React 18** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Zustand** - State management (optional, not used yet)
- **date-fns** - Date utilities
- **ics** - Calendar file generation

### Backend

- **Next.js API Routes** - Serverless functions
- **Node.js** - Runtime
- **TypeScript** - Type safety

### Database

- **Supabase** - PostgreSQL wrapper with:
  - Real-time subscriptions
  - Row-level security (RLS)
  - Automatic backups
  - Vector support (optional)

### External Services

- **Resend** - Email service
- **Vercel** - Deployment & hosting

## Project Structure

```
home-command-center/
│
├── pages/                    # Next.js pages & API routes
│   ├── index.tsx            # Login page
│   ├── dashboard.tsx        # Projects page
│   ├── costco.tsx           # Costco form page
│   ├── pt.tsx               # PT tracker page
│   ├── _app.tsx             # App wrapper
│   ├── _document.tsx        # HTML shell
│   │
│   └── api/                 # API Routes
│       ├── auth/
│       │   └── verify-pin.ts      # PIN verification
│       ├── projects/
│       │   ├── index.ts           # GET/POST projects
│       │   └── [id].ts            # PATCH/DELETE projects
│       ├── costco/
│       │   └── index.ts           # GET/POST submissions
│       ├── pt/
│       │   ├── index.ts           # GET/POST reminders
│       │   └── [id].ts            # POST/PATCH sessions
│       ├── calendar/
│       │   └── generate.ts        # ICS file generation
│       └── email/
│           └── send.ts            # Email notifications
│
├── components/              # React components
│   ├── Layout.tsx           # Main layout wrapper
│   ├── Login.tsx            # Login form
│   ├── ProjectManager.tsx   # Projects module
│   ├── CostcoForm.tsx       # Costco module
│   └── PTTracker.tsx        # PT module
│
├── lib/                     # Utilities
│   ├── supabase.ts          # Supabase client
│   ├── auth.ts              # PIN authentication
│   └── calendar.ts          # ICS generation
│
├── styles/                  # CSS
│   └── globals.css          # Tailwind CSS
│
├── supabase/                # Database
│   └── schema.sql           # PostgreSQL schema
│
├── public/                  # Static assets
│
├── SETUP.md                 # Setup guide
├── DEPLOYMENT.md            # Vercel deployment guide
├── API.md                   # API reference
├── ARCHITECTURE.md          # This file
├── README.md                # Project overview
├── package.json             # Dependencies
├── tsconfig.json            # TypeScript config
├── tailwind.config.js       # Tailwind config
├── next.config.js           # Next.js config
├── vercel.json              # Vercel config
└── .gitignore               # Git ignore rules
```

## Data Flow

### 1. Authentication Flow

```
User enters PIN
       │
       ▼
POST /api/auth/verify-pin
       │
       ├─ Verify PIN matches NEXT_PUBLIC_APP_PIN
       │
       ├─ Query users table by name
       │
       ├─ Create user if doesn't exist
       │
       └─ Return userId + userName
       │
       ▼
localStorage.setItem('app_auth', {token, userId, userName})
       │
       ▼
Redirect to /dashboard
```

### 2. Project Creation Flow

```
User fills form (title, dates, scope, cost)
       │
       ▼
onSubmit → Check date overlap locally
       │
       ├─ No overlap? Continue
       ├─ Overlap? Show error
       │
       ▼
POST /api/projects
       │
       ├─ Query projects table for overlaps
       │
       ├─ No overlap? Create project
       ├─ Overlap? Return error
       │
       └─ INSERT INTO projects
       │
       ├─ INSERT INTO project_approvals (audit log)
       │
       └─ Return created project
       │
       ▼
Update UI, refetch projects
```

### 3. Email Notification Flow

```
User approves project
       │
       ▼
PATCH /api/projects/[id] with status=approved
       │
       ├─ Update project status
       │
       └─ Optionally call POST /api/email/send
       │
       ▼
Resend API sends email
       │
       ├─ Template rendered
       ├─ Email queued
       │
       └─ INSERT INTO email_logs (audit)
       │
       ▼
Email delivered to recipient
```

## Database Schema

### Tables

```sql
users
├── id (UUID, PK)
├── name (string, unique)
├── email (string, unique)
├── role (admin | user)
└── timestamps

projects
├── id (UUID, PK)
├── title (string)
├── description (text)
├── status (pending|approved|scheduled|in_progress|completed|cancelled)
├── scope (string)
├── start_date (date)
├── end_date (date)
├── estimated_cost (decimal)
├── approved_by (FK → users)
├── created_by (FK → users)
└── timestamps

project_approvals
├── id (UUID, PK)
├── project_id (FK → projects)
├── user_id (FK → users)
├── action (string)
├── notes (text)
└── created_at

costco_submissions
├── id (UUID, PK)
├── submitted_by (FK → users)
├── items (JSONB array)
├── total_items (int)
├── notes (text)
└── timestamps

costco_items
├── id (UUID, PK)
├── item_name (string, unique)
├── frequency (int)
├── last_submitted (timestamp)
└── created_at

pt_reminders
├── id (UUID, PK)
├── user_id (FK → users)
├── exercise_name (string)
├── description (text)
├── frequency (daily|weekly|twice_weekly|monthly)
├── sets (int)
├── reps (int)
├── notes (text)
├── active (boolean)
└── timestamps

pt_sessions
├── id (UUID, PK)
├── reminder_id (FK → pt_reminders)
├── user_id (FK → users)
├── session_date (date)
├── completed (boolean)
├── notes (text)
├── duration_minutes (int)
└── timestamps

email_logs
├── id (UUID, PK)
├── recipient_email (string)
├── subject (string)
├── email_type (project_approval|costco_reminder|pt_reminder)
├── sent_at (timestamp)
├── status (sent|failed|bounced)
└── error_message (text)
```

### Indexes

```sql
projects(status)
projects(start_date)
projects(end_date)
projects(created_by)
costco_submissions(submitted_by)
costco_submissions(submitted_at)
pt_reminders(user_id)
pt_reminders(active)
pt_sessions(reminder_id)
pt_sessions(session_date)
email_logs(sent_at)
```

### RLS Policies

- Public read on projects, reminders, sessions
- Insert/update only by creator or for own data
- No delete except by admin

## API Architecture

### Authentication

No session tokens. Instead:
1. User enters PIN
2. PIN verified server-side
3. Client stores auth in localStorage
4. Each request includes userId in body

**Security:** PIN only checked on login. Database RLS enforces data access.

### Request/Response Pattern

All endpoints follow pattern:

```javascript
// Request
{
  method: 'GET|POST|PATCH|DELETE',
  headers: { 'Content-Type': 'application/json' },
  body: { /* data */ }
}

// Response
{
  success: true|false,
  data?: { /* result */ },
  message?: string
}
```

### Error Handling

```javascript
try {
  // Fetch from database
  const { data, error } = await supabase.from('table').select();
  
  if (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
  
  return res.status(200).json({ success: true, data });
} catch (error) {
  return res.status(500).json({ success: false, message: 'Server error' });
}
```

## Component Architecture

### Pages

- `index.tsx` - Login, no auth required
- `dashboard.tsx` - Projects, auth required
- `costco.tsx` - Costco form, auth required
- `pt.tsx` - PT tracker, auth required

### Components

Each module (ProjectManager, CostcoForm, PTTracker) is self-contained:

```typescript
export const ProjectManager: React.FC = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    fetchProjects();
  }, []);
  
  const handleSubmit = async (data) => {
    const response = await fetch('/api/projects', { /* ... */ });
    // ...
  };
  
  return (
    // JSX
  );
};
```

### State Management

Currently using React hooks (`useState`, `useEffect`). For larger app, add Zustand:

```typescript
const useProjectStore = create((set) => ({
  projects: [],
  setProjects: (projects) => set({ projects }),
  fetchProjects: async () => {
    const data = await fetch('/api/projects').then(r => r.json());
    set({ projects: data.data });
  }
}));
```

## Styling Strategy

### Tailwind CSS

All styling uses Tailwind utility classes:

```html
<button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
  Click me
</button>
```

### CSS Classes

Predefined utility classes in `styles/globals.css`:

```css
.btn { @apply px-4 py-2 rounded font-medium transition-colors; }
.btn-primary { @apply bg-blue-500 text-white hover:bg-blue-600; }
.card { @apply bg-white rounded-lg shadow-sm p-6 border; }
```

## Deployment Architecture

### Vercel

```
GitHub Repository
       │
       ├─ New commit detected
       │
       ▼
Vercel Build
├─ npm install
├─ npm run build
├─ Run type-check
│
▼
Deploy to CDN
├─ API Routes → Serverless Functions
├─ Static Pages → Edge Cache
│
└─ Domain → https://xxx.vercel.app
```

### Environment Setup

```
Local (.env.local)
       │
       ├─ Development mode
       │
       └─ SQLite (test)

Vercel (Environment Variables)
       │
       ├─ Production mode
       │
       └─ Supabase PostgreSQL
```

## Performance Considerations

### Frontend

- **Code Splitting**: Next.js splits per page
- **Image Optimization**: Next.js Image component
- **CSS-in-JS**: Tailwind purges unused styles

### Backend

- **Database Indexes**: Indexes on frequently queried columns
- **Query Optimization**: Select only needed fields
- **Caching**: No caching layer yet (add Redis if needed)

### Database

- **Connection Pooling**: Supabase handles
- **Row-Level Security**: Enforced at database level
- **Replication**: Automatic across availability zones

## Security Architecture

### Frontend

- PIN stored in localStorage (not httpOnly - browser access needed)
- No tokens stored
- HTTPS enforced (Vercel)

### Backend

- PIN verified server-side
- API keys never exposed to client
- RLS policies enforce data access
- Input validation on all endpoints

### Database

- RLS policies on all tables
- No direct public access
- Service role key never shared

## Scalability Plan

### Phase 1 (Current)
- Single Vercel project
- Supabase free tier
- Up to 100 concurrent users

### Phase 2 (Scaling)
- Supabase Pro ($25/mo)
- Add caching layer (Redis)
- Database connection pooling

### Phase 3 (Large Scale)
- Multiple Vercel regions
- Global CDN (Cloudflare)
- Database replication
- Message queue (Bull)

## Testing Strategy

### Unit Tests (Not Implemented)

Add Jest:

```bash
npm install --save-dev jest @testing-library/react
```

```typescript
// __tests__/lib/auth.test.ts
describe('verifyPin', () => {
  test('should verify correct PIN', () => {
    expect(verifyPin('1234')).toBe(true);
  });
  
  test('should reject incorrect PIN', () => {
    expect(verifyPin('5678')).toBe(false);
  });
});
```

### Integration Tests (Not Implemented)

Add Cypress:

```bash
npm install --save-dev cypress
```

```typescript
// cypress/e2e/project-creation.cy.ts
describe('Project Creation', () => {
  it('should create a project', () => {
    cy.visit('/');
    cy.get('input[name=pin]').type('1234');
    cy.get('button').contains('Login').click();
    cy.get('button').contains('New Project').click();
    // ...
  });
});
```

## Monitoring & Observability

### Logs

- **Vercel Logs**: Real-time function logs
- **Supabase Logs**: Database query logs
- **Resend Logs**: Email delivery logs

### Metrics

- Page load time (Vercel Analytics)
- API response time (from logs)
- Email delivery rate (Resend dashboard)
- Database query performance (Supabase)

### Alerts

Set up in Vercel → Settings → Analytics:
- Deployment failures
- Function errors
- High latency

## Future Improvements

1. **Authentication** - Add email/OAuth login
2. **Notifications** - Real-time updates (Supabase Realtime)
3. **Mobile App** - React Native with same API
4. **Offline Support** - Service worker caching
5. **Advanced Analytics** - Project completion trends
6. **File Uploads** - Supabase Storage for project photos
7. **Mobile Push** - Firebase Cloud Messaging
8. **Search** - Full-text search on projects/reminders
9. **Two-Factor Auth** - MFA for PIN login
10. **Webhooks** - Third-party integrations

---

For detailed implementation, see individual files in the codebase.
