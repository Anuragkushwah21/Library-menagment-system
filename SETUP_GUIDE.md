# Library Management System - Setup Guide

## Quick Start

### 1. Environment Configuration

Update `.env.local` with your credentials:

```env
# MongoDB Connection
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/Library-management?retryWrites=true&w=majority

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-a-random-string-of-32-characters

# Email Configuration (Gmail SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-gmail@gmail.com
SMTP_PASSWORD=your-app-specific-password
SMTP_FROM=Library Management <noreply@library.com>
ADMIN_EMAIL=admin@library.com

# Optional: Cron job secret
CRON_SECRET=your-secret-key-for-cron-endpoints
```

### 2. Setup Gmail SMTP

To use Gmail for sending emails:

1. Go to [Google Account Settings](https://myaccount.google.com/)
2. Enable "Less secure app access" OR use App Passwords:
   - Go to Security tab
   - Enable 2-Factor Authentication
   - Create App Password for "Mail"
   - Use this password in `SMTP_PASSWORD`

3. Test the connection:
```bash
npm test-email
```

### 3. MongoDB Setup

#### Option A: MongoDB Atlas (Cloud)
1. Create account at [mongodb.com](https://www.mongodb.com/)
2. Create a new cluster
3. Create database: `Library-management`
4. Get connection string and add to `.env.local`

#### Option B: Local MongoDB
```bash
# Install MongoDB
# macOS: brew install mongodb-community
# Ubuntu: sudo apt-get install mongodb

# Start MongoDB
mongod

# Connection string for local
MONGO_URI=mongodb://127.0.0.1:27017/Library-management
```

### 4. First Time Setup

```bash
# Install dependencies
pnpm install

# Create initial admin account (hardcoded demo)
# Email: admin@library.com
# Password: admin123

# Start development server
pnpm dev

# Open in browser
# http://localhost:3000/login
```

### 5. Create Admin Account in Database

```bash
# Open MongoDB shell or use MongoDB Compass
# Run this query in the library-management database:

db.admins.insertOne({
  email: "admin@library.com",
  password: "$2a$10$...", // bcrypt hashed "admin123"
  name: "Admin User",
  emailVerified: true,
  createdAt: new Date()
})
```

OR use the Admin Registration API:

```bash
curl -X POST http://localhost:3000/api/admin/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newadmin@example.com",
    "password": "securePassword123",
    "name": "New Admin"
  }'
```

---

## Feature Setup

### A. Email Verification for Students

**What happens:**
1. Admin adds a new student
2. System sends verification email automatically
3. Student clicks link to verify email
4. Email is marked as verified in database

**To test:**
```bash
curl -X POST http://localhost:3000/api/students \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Student",
    "email": "test@example.com",
    "phone": "9876543210",
    "membershipEndDate": "2025-12-31",
    "paymentStatus": "unpaid"
  }'

# Check email (or check SMTP logs if using mock)
```

---

### B. Subscription Reminders

**What happens:**
1. System checks daily for students with expiring subscriptions
2. 1-7 days before expiry: Sends "subscription ending soon" email
3. After expiry: Sends "subscription expired" email

**Setup Cron Job:**

**Option 1: EasyCron (Free)**
1. Go to [EasyCron.com](https://www.easycron.com/)
2. Sign up and create a cron job:
   - URL: `https://your-domain.com/api/send-reminders`
   - Method: POST
   - Headers: `Authorization: Bearer test-secret`
   - Schedule: `0 9 * * *` (daily at 9 AM UTC)

**Option 2: Vercel Cron (if deployed to Vercel)**
Create `lib/cron.ts`:
```typescript
import { sendReminders } from '@/lib/reminders';

export async function GET() {
  await sendReminders();
  return Response.json({ success: true });
}

export const config = {
  maxDuration: 60,
};
```

**Option 3: Manual Testing**
```bash
curl -X POST http://localhost:3000/api/send-reminders \
  -H "Authorization: Bearer test-secret" \
  -H "Content-Type: application/json"
```

---

### C. Payment Status Management

**Update payment status for a student:**

```bash
curl -X PUT http://localhost:3000/api/students/STUDENT_ID \
  -H "Content-Type: application/json" \
  -d '{
    "paymentStatus": "paid",
    "membershipEndDate": "2025-12-31"
  }'
```

**In Dashboard UI:**
1. Go to Admin → All Students
2. Click on a student
3. Change payment status (paid/unpaid/pending)
4. System automatically updates

---

### D. Book Management

**Issue a book to student:**

```bash
curl -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Clean Code",
    "author": "Robert Martin",
    "isbn": "978-0132350884",
    "studentId": "STUDENT_ID",
    "dueDate": "2025-05-19"
  }'
```

**Return a book:**

```bash
curl -X PUT http://localhost:3000/api/books/BOOK_ID \
  -H "Content-Type: application/json" \
  -d '{"status": "returned"}'
```

---

### E. Seat Management (30 seats)

**Add a new seat (up to 30 total):**

```bash
curl -X POST http://localhost:3000/api/seats \
  -H "Content-Type: application/json" \
  -d '{
    "seatNumber": 1,
    "status": "available"
  }'
```

**Reserve a seat for student:**

```bash
curl -X POST http://localhost:3000/api/seats \
  -H "Content-Type: application/json" \
  -d '{
    "seatNumber": 2,
    "studentId": "STUDENT_ID",
    "reservedUntil": "2025-06-04"
  }'
```

**Release a seat (make available):**

```bash
curl -X PUT http://localhost:3000/api/seats/SEAT_ID \
  -H "Content-Type: application/json" \
  -d '{"status": "available"}'
```

**View seat statistics:**

```bash
curl http://localhost:3000/api/seats | jq '.stats'
```

---

## Database Schema

### Collections Created Automatically:

- **students**: Student records with membership info
- **books**: Book issues/returns tracking
- **seats**: Seat reservations (max 30)
- **admins**: Admin user accounts

### First Document Creation:

Each collection is created automatically when first document is inserted. No manual migration needed.

---

## Testing APIs

### Using Postman

1. Import the API collection (create in Postman):
   - Base URL: `http://localhost:3000/api`
   - Create requests for each endpoint
   - Save as collection for reuse

### Using Thunder Client (VS Code)

1. Install "Thunder Client" extension
2. Click extension icon
3. Create request
4. Method: POST
5. URL: `http://localhost:3000/api/students`
6. Body: JSON with student details

### Using cURL (Terminal)

```bash
# GET all students
curl http://localhost:3000/api/students

# GET with filters
curl "http://localhost:3000/api/students?search=john&status=paid"

# POST - Add student
curl -X POST http://localhost:3000/api/students \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","phone":"123","membershipEndDate":"2025-12-31"}'

# PUT - Update student
curl -X PUT http://localhost:3000/api/students/ID \
  -H "Content-Type: application/json" \
  -d '{"paymentStatus":"paid"}'

# DELETE - Remove student
curl -X DELETE http://localhost:3000/api/students/ID
```

---

## UI Usage

### Login
- Email: `admin@library.com`
- Password: `admin123` (demo) or use your registered account

### Dashboard
- View KPIs: Students, Paid Members, Available Seats, Books Issued
- See charts: Student growth, payment status distribution
- Recent activity feed

### All Students
- Search by name/email
- Filter by payment status
- Add new student
- Edit student details
- Delete student
- Issue books
- Manage membership

### Memberships
- View paid members only
- See subscription status
- Color-coded expiry warnings:
  - Green: > 30 days
  - Yellow: 1-30 days
  - Red: Expired
- Send renewal reminder emails

### Books
- Issue books to students
- Track due dates
- Mark as returned
- View overdue books
- See student details

### Seats
- View all 30 seats
- See statistics (available/reserved/occupied)
- Reserve seat for student
- Release seat
- Add/delete seats
- View student name & reservation duration

---

## Troubleshooting

### Email not working?

1. **Check environment variables:**
```bash
cat .env.local | grep SMTP
```

2. **Check Gmail settings:**
   - Account → Security → App Passwords
   - Create "Mail" app password
   - Use that password, not your regular password

3. **Check server logs:**
```bash
pnpm dev 2>&1 | grep -i "email\|smtp"
```

4. **Test email directly:**
```typescript
// Add to api/test-email/route.ts
import { sendEmail } from '@/lib/email';

export async function GET() {
  await sendEmail({
    to: 'your-email@gmail.com',
    subject: 'Test',
    html: '<p>Test email</p>'
  });
  return Response.json({ success: true });
}
```

Then visit: `http://localhost:3000/api/test-email`

### MongoDB connection error?

1. **Check connection string:**
```bash
# Local MongoDB
MONGO_URI=mongodb://localhost:27017/Library-management

# MongoDB Atlas
# Ensure IP whitelist includes your IP (or 0.0.0.0/0)
# Check username/password are correct
```

2. **Test connection:**
```bash
# Local
mongo mongodb://localhost:27017/Library-management

# Atlas - check in MongoDB Compass with your connection string
```

### Seat not reserving?

1. Verify student exists: `GET /api/students`
2. Copy exact student ID (ObjectId)
3. Check seat number isn't already used
4. Ensure `reservedUntil` is in future (or omit for default 30 days)

---

## Production Deployment

### Deploy to Vercel

```bash
# Connect to Vercel
vercel login

# Deploy
vercel

# Set environment variables in Vercel dashboard:
# - MONGO_URI
# - NEXTAUTH_SECRET (generate new one)
# - NEXTAUTH_URL (your production domain)
# - SMTP_* credentials
# - CRON_SECRET
```

### Production Checklist

- [ ] Update `NEXTAUTH_URL` to production domain
- [ ] Generate new `NEXTAUTH_SECRET`
- [ ] Ensure MongoDB Atlas IP whitelist includes Vercel IPs
- [ ] Set up cron job for reminders (EasyCron or similar)
- [ ] Test email delivery with real email account
- [ ] Create production admin account
- [ ] Backup MongoDB data regularly
- [ ] Enable HTTPS (automatic with Vercel)
- [ ] Setup error tracking (Sentry)
- [ ] Monitor API response times

---

## Commands Reference

```bash
# Development
pnpm dev                 # Start dev server
pnpm build               # Build for production
pnpm start               # Start production build

# Database
pnpm db:push             # Push schema to database (if using Prisma)
pnpm db:seed             # Seed test data

# Testing
pnpm test                # Run tests
pnpm test:watch          # Watch mode

# Linting
pnpm lint                # Check code quality
pnpm lint:fix            # Auto-fix linting issues

# Type checking
pnpm type-check          # TypeScript type checking
```

---

## File Structure

```
/app
  /api
    /students           # Student endpoints
    /books              # Book endpoints
    /seats              # Seat endpoints
    /admin              # Admin auth endpoints
    /verify-email       # Email verification
    /send-reminders     # Subscription reminders
  /admin                # Admin dashboard pages
  /login                # Login page
  layout.tsx
  page.tsx

/models
  Student.ts            # Student schema
  Book.ts               # Book schema
  Seat.ts               # Seat schema
  Admin.ts              # Admin schema

/lib
  mongodb.ts            # Database connection
  email.ts              # Email utilities
  mock-data.ts          # Sample data

/components/admin       # Dashboard components
```

---

## Support

For issues:
1. Check console logs: `pnpm dev`
2. Check `.env.local` for typos
3. Verify MongoDB/email credentials
4. Clear browser cache: Ctrl+Shift+Delete (or Cmd+Shift+Delete)
5. Restart dev server: Stop and `pnpm dev`

For detailed API reference, see: `API_DOCUMENTATION.md`

Happy managing! 📚
