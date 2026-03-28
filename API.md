# API Documentation

Complete reference for all Home Command Center API endpoints.

## Base URL
- Development: `http://localhost:3000/api`
- Production: `https://your-domain.vercel.app/api`

## Authentication

All endpoints accept requests from any client after PIN verification. PIN validation happens in `POST /auth/verify-pin`.

```json
{
  "pin": "1234",
  "userName": "Benjamin"
}
```

Response includes `userId` to use in subsequent requests.

---

## Authentication Endpoints

### POST /auth/verify-pin

Verify PIN and get user ID for session.

**Request:**
```json
{
  "pin": "1234",
  "userName": "Benjamin"
}
```

**Response:**
```json
{
  "success": true,
  "userId": "uuid-here",
  "userName": "Benjamin"
}
```

**Status Codes:**
- `200` - Success
- `400` - Missing fields
- `401` - Invalid PIN
- `500` - Server error

---

## Project Endpoints

### GET /projects

Get all projects.

**Query Parameters:** None

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "Kitchen Renovation",
      "description": "...",
      "status": "pending",
      "scope": "Kitchen",
      "start_date": "2025-04-01",
      "end_date": "2025-04-15",
      "estimated_cost": 2500.00,
      "created_by": "uuid",
      "created_at": "2025-03-29T00:00:00Z",
      "updated_at": "2025-03-29T00:00:00Z"
    }
  ]
}
```

### POST /projects

Create new project.

**Request:**
```json
{
  "title": "Kitchen Renovation",
  "description": "Remodel kitchen cabinets and countertops",
  "scope": "Kitchen",
  "startDate": "2025-04-01",
  "endDate": "2025-04-15",
  "estimatedCost": 2500,
  "createdBy": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Kitchen Renovation",
    ...
  }
}
```

**Validation:**
- Title required
- startDate required
- endDate required
- createdBy required
- endDate must be >= startDate
- No overlapping projects allowed

**Status Codes:**
- `201` - Created
- `400` - Validation error (e.g., overlap)
- `500` - Server error

### PATCH /projects/[id]

Update project status or details.

**Request:**
```json
{
  "status": "approved",
  "approvedBy": "uuid",
  "notes": "Looks good!"
}
```

**Response:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Valid Statuses:**
- `pending` - Awaiting approval
- `approved` - Approved by user
- `scheduled` - Scheduled in calendar
- `in_progress` - Currently happening
- `completed` - Finished
- `cancelled` - Cancelled

**Status Codes:**
- `200` - Updated
- `400` - Invalid ID
- `500` - Server error

### DELETE /projects/[id]

Delete project.

**Response:**
```json
{
  "success": true,
  "message": "Project deleted"
}
```

---

## Costco Endpoints

### GET /costco

Get all submissions (recent first).

**Query Parameters:**
- `limit` (optional): Max results (default 50)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "submitted_by": "uuid",
      "items": [
        {
          "item": "Milk",
          "quantity": 2,
          "notes": "Whole milk"
        }
      ],
      "total_items": 1,
      "notes": "Urgent items",
      "submitted_at": "2025-03-29T00:00:00Z",
      "updated_at": "2025-03-29T00:00:00Z"
    }
  ]
}
```

### POST /costco

Submit new grocery request.

**Request:**
```json
{
  "submittedBy": "uuid",
  "items": [
    {
      "item": "Milk",
      "quantity": 2,
      "notes": "Whole milk"
    },
    {
      "item": "Bread",
      "quantity": 1,
      "notes": ""
    }
  ],
  "notes": "Please grab these next trip"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    ...
  }
}
```

**Validation:**
- submittedBy required
- items array required
- At least one item required
- Each item must have "item" and "quantity"

**Status Codes:**
- `201` - Created
- `400` - Validation error
- `500` - Server error

---

## PT Endpoints

### GET /pt

Get PT reminders for user.

**Query Parameters:**
- `userId` (required): User ID
- `type` (optional): "sessions" to get sessions instead of reminders

**Response (reminders):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "exercise_name": "Knee Raises",
      "description": "...",
      "frequency": "daily",
      "sets": 3,
      "reps": 15,
      "notes": "...",
      "active": true,
      "created_at": "2025-03-29T00:00:00Z",
      "updated_at": "2025-03-29T00:00:00Z"
    }
  ]
}
```

**Response (sessions):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "reminder_id": "uuid",
      "user_id": "uuid",
      "session_date": "2025-03-29",
      "completed": true,
      "notes": "Felt good",
      "duration_minutes": 30
    }
  ]
}
```

### POST /pt

Create new PT reminder.

**Request:**
```json
{
  "userId": "uuid",
  "exerciseName": "Knee Raises",
  "description": "Lie on back, raise knee to chest",
  "frequency": "daily",
  "sets": 3,
  "reps": 15,
  "notes": "Do slowly"
}
```

**Response:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Valid Frequencies:**
- `daily`
- `weekly`
- `twice_weekly`
- `monthly`

**Status Codes:**
- `201` - Created
- `400` - Validation error
- `500` - Server error

### POST /pt/[id]

Log PT session.

**Request:**
```json
{
  "userId": "uuid",
  "sessionDate": "2025-03-29",
  "completed": true,
  "notes": "Felt great",
  "durationMinutes": 30
}
```

**Response:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Status Codes:**
- `201` - Created
- `400` - Validation error
- `500` - Server error

### PATCH /pt/[id]

Update PT reminder.

**Request:**
```json
{
  "active": false,
  "exerciseName": "Knee Raises",
  "description": "...",
  "frequency": "daily",
  "sets": 3,
  "reps": 15,
  "notes": "..."
}
```

---

## Calendar Endpoints

### GET /calendar/generate

Download projects as .ics file.

**Query Parameters:** None

**Response:** Binary .ics file (download)

**Status Codes:**
- `200` - Success (file download)
- `500` - Server error

**File Details:**
- Includes all non-pending, non-cancelled projects
- Sorted by start date
- Compatible with Outlook, Google Calendar, Apple Calendar

---

## Email Endpoints

### POST /email/send

Send email notification.

**Request:**
```json
{
  "to": "benjamin@example.com",
  "subject": "Project Approved",
  "emailType": "project_approval",
  "data": {
    "title": "Kitchen Renovation",
    "status": "approved",
    "scope": "Kitchen",
    "startDate": "2025-04-01",
    "endDate": "2025-04-15",
    "estimatedCost": 2500,
    "notes": "Looks good!"
  }
}
```

**Email Types:**
- `project_approval` - Project status change
- `costco_reminder` - Grocery submission
- `pt_reminder` - Exercise reminder

**Response:**
```json
{
  "success": true,
  "message": "Email sent",
  "id": "email-id-from-resend"
}
```

**Status Codes:**
- `200` - Sent
- `400` - Validation error
- `500` - Failed to send

---

## Error Handling

All endpoints return consistent error format:

```json
{
  "success": false,
  "message": "Descriptive error message"
}
```

**Common Status Codes:**
- `400` - Bad request (validation error)
- `401` - Unauthorized (invalid PIN)
- `405` - Method not allowed
- `500` - Server error

---

## Rate Limiting

No built-in rate limiting. Consider adding if deployed to production:

```javascript
// Example middleware
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
```

---

## Webhooks

No webhook support currently. Email notifications are sent synchronously.

To add async notifications:
1. Add job queue (Bull, RQ)
2. Move email sending to background job
3. Return immediately with job ID

---

## Testing

### Using cURL

```bash
# Verify PIN
curl -X POST http://localhost:3000/api/auth/verify-pin \
  -H "Content-Type: application/json" \
  -d '{"pin":"1234","userName":"Benjamin"}'

# Create project
curl -X POST http://localhost:3000/api/projects \
  -H "Content-Type: application/json" \
  -d '{
    "title":"Test Project",
    "startDate":"2025-04-01",
    "endDate":"2025-04-10",
    "createdBy":"<uuid>"
  }'

# Get projects
curl http://localhost:3000/api/projects
```

### Using Postman

1. Import endpoints above
2. Set base URL to `http://localhost:3000/api`
3. Test each endpoint

---

## Versioning

Current API: v1 (no version prefix)

Future versions would use `/api/v2/projects`, etc.

---

## Security Notes

1. **PIN verification** happens server-side
2. **Supabase RLS** enforces row-level security
3. **HTTPS only** in production
4. **API keys** never exposed to client
5. **CORS** configured for Vercel domain

---

## Pagination

Not implemented. Use client-side filtering/sorting for large datasets.

To add pagination:

```javascript
const page = req.query.page || 1;
const limit = req.query.limit || 20;
const offset = (page - 1) * limit;

const { data, count } = await supabase
  .from('projects')
  .select('*', { count: 'exact' })
  .range(offset, offset + limit - 1);

return res.json({
  data,
  page,
  limit,
  total: count
});
```

---

For more details, see individual components and pages in the codebase.
