# Library Management System Admin Dashboard

A complete, production-ready admin dashboard for managing library operations with student management, book tracking, seat reservations, and automated email notifications.

## Features Implemented ✅

### 1. **Student Management**
- ✅ Add/Edit/Delete students
- ✅ Track payment status (paid/unpaid/pending)
- ✅ Manage membership dates and expiry
- ✅ Email verification for students
- ✅ Search and filter students

### 2. **Book Management**
- ✅ Issue books to students
- ✅ Track book status (issued/returned/overdue)
- ✅ Automatic due date tracking
- ✅ Return books and mark as returned
- ✅ Search books by title, author, or student

### 3. **Seat Management**
- ✅ Manage library seats (30 total)
- ✅ Reserve seats for students
- ✅ Release/make seats available
- ✅ Track reservation duration
- ✅ View seat statistics (available/reserved/occupied)

### 4. **Email Notifications**
- ✅ Student email verification (via nodemailer)
- ✅ Subscription ending reminders (1-7 days before)
- ✅ Subscription expired reminders (after expiry)
- ✅ Admin email verification
- ✅ SMTP configuration (Gmail, custom SMTP, etc.)

### 5. **Authentication**
- ✅ Admin login with credentials
- ✅ Email verification for admins
- ✅ Password hashing with bcrypt
- ✅ NextAuth v5 integration
- ✅ Demo account: admin@library.com / admin123

### 6. **Dashboard**
- ✅ KPI cards (Students, Paid Members, Seats, Books)
- ✅ Charts (Student growth, Payment status)
- ✅ Recent activity feed
- ✅ Responsive design
- ✅ Dark theme toggle

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Backend**: Next.js API Routes with Node.js runtime
- **Database**: MongoDB (Atlas or Local)
- **Authentication**: NextAuth v5, bcryptjs
- **Email**: Nodemailer (SMTP)
- **UI**: Shadcn/ui, Tailwind CSS v4
- **Charts**: Recharts
- **ORM/Validation**: Mongoose, Zod

## Quick Start

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Configure Environment
Edit `.env.local`:
```env
MONGO_URI=your-mongodb-connection-string
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=app-specific-password
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-random-32-char-string
```

### 3. Start Development Server
```bash
pnpm dev
```

Visit `http://localhost:3000/login`

### 4. Default Login Credentials
- **Email**: admin@library.com
- **Password**: admin123

## API Endpoints

All endpoints documented in `API_DOCUMENTATION.md`

### Students
- `GET /api/students` - List all students
- `POST /api/students` - Add new student
- `GET /api/students/[id]` - Get student details
- `PUT /api/students/[id]` - Update student
- `DELETE /api/students/[id]` - Delete student

### Books
- `GET /api/books` - List books
- `POST /api/books` - Issue book to student
- `GET /api/books/[id]` - Get book details
- `PUT /api/books/[id]` - Update book status
- `DELETE /api/books/[id]` - Delete book

### Seats
- `GET /api/seats` - List seats with stats
- `POST /api/seats` - Add new seat
- `GET /api/seats/[id]` - Get seat details
- `PUT /api/seats/[id]` - Update/reserve seat
- `DELETE /api/seats/[id]` - Delete seat

### Email & Reminders
- `GET /api/verify-email?token=...` - Verify student email
- `POST /api/send-reminders` - Send subscription reminders (cron)
- `POST /api/admin/register` - Register new admin
- `POST /api/admin/login` - Admin login
- `GET /api/verify-admin?token=...` - Verify admin email

## Testing the APIs

### Test Add Student
```bash
curl -X POST http://localhost:3000/api/students \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "9876543210",
    "membershipEndDate": "2025-12-31",
    "paymentStatus": "paid"
  }'
```

### Test Issue Book
```bash
# First get student ID from students endpoint
STUDENT_ID="..."

curl -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -d "{
    \"title\": \"Clean Code\",
    \"author\": \"Robert Martin\",
    \"isbn\": \"978-0132350884\",
    \"studentId\": \"$STUDENT_ID\",
    \"dueDate\": \"2025-05-19\"
  }"
```

### Test Reserve Seat
```bash
curl -X POST http://localhost:3000/api/seats \
  -H "Content-Type: application/json" \
  -d "{
    \"seatNumber\": 1,
    \"studentId\": \"$STUDENT_ID\",
    \"reservedUntil\": \"2025-06-04\"
  }"
```

## File Structure

```
/app
  /api
    /students               # Student CRUD APIs
    /books                  # Book management APIs
    /seats                  # Seat management APIs
    /admin                  # Admin auth APIs
    /verify-email           # Email verification
    /send-reminders         # Subscription reminders
  /admin                    # Admin dashboard pages
  /login                    # Login page
  layout.tsx
  page.tsx

/models
  Student.ts                # Student MongoDB schema
  Book.ts                   # Book MongoDB schema
  Seat.ts                   # Seat MongoDB schema
  Admin.ts                  # Admin MongoDB schema

/components/admin           # Dashboard UI components
  sidebar.tsx
  top-nav.tsx
  stat-card.tsx
  data-table.tsx
  student-chart.tsx
  payment-chart.tsx
  recent-activity.tsx

/lib
  mongodb.ts                # MongoDB connection
  email.ts                  # Email utilities
  mock-data.ts              # Sample data

/auth
  auth.config.ts            # NextAuth configuration
  auth.ts                   # Auth exports

/middleware.ts              # Route protection
```

## Database Schemas

### Student Collection
```javascript
{
  name: String,
  email: String (unique),
  phone: String,
  paymentStatus: 'paid' | 'unpaid' | 'pending',
  membershipEndDate: Date,
  membershipStatus: 'active' | 'inactive' | 'expired',
  emailVerified: Boolean,
  subscriptionReminderSent: Boolean,
  subscriptionExpiredReminderSent: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Book Collection
```javascript
{
  title: String,
  author: String,
  isbn: String,
  status: 'available' | 'issued' | 'returned' | 'overdue',
  studentId: ObjectId (ref: Student),
  studentName: String,
  studentEmail: String,
  issuedDate: Date,
  dueDate: Date,
  returnedDate: Date,
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Seat Collection
```javascript
{
  seatNumber: Number (unique),
  status: 'available' | 'reserved' | 'occupied',
  studentId: ObjectId (ref: Student),
  studentName: String,
  studentEmail: String,
  reservedDate: Date,
  reservedUntil: Date,
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Admin Collection
```javascript
{
  email: String (unique),
  password: String (hashed with bcrypt),
  name: String,
  emailVerified: Boolean,
  createdAt: Date
}
```

## Setup Email Service

### Gmail SMTP
1. Enable 2-Factor Authentication in Google Account
2. Create App Password for "Mail"
3. Use app password in `.env.local`
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-specific-password
```

### Custom SMTP (Mailgun, SendGrid, etc.)
Update SMTP variables in `.env.local`

## Setup Subscription Reminders (Cron Job)

### Option 1: EasyCron (Free)
1. Visit [easycron.com](https://www.easycron.com/)
2. Create new cron job:
   - URL: `https://your-domain.com/api/send-reminders`
   - Method: POST
   - Headers: `Authorization: Bearer test-secret`
   - Schedule: `0 9 * * *` (daily at 9 AM)

### Option 2: Manual Testing
```bash
curl -X POST http://localhost:3000/api/send-reminders \
  -H "Authorization: Bearer test-secret" \
  -H "Content-Type: application/json"
```

## Deployment

### Deploy to Vercel
```bash
vercel login
vercel
```

**Update environment variables in Vercel dashboard:**
- `MONGO_URI`
- `NEXTAUTH_SECRET` (generate new)
- `NEXTAUTH_URL` (production domain)
- `SMTP_*` credentials
- `CRON_SECRET`

### Production Checklist
- [ ] Use production MongoDB URL
- [ ] Set proper NEXTAUTH_SECRET
- [ ] Configure SMTP with real email service
- [ ] Setup cron job for reminders
- [ ] Enable HTTPS (auto with Vercel)
- [ ] Monitor error logs
- [ ] Backup database regularly

## Troubleshooting

### Email Not Sending
1. Check `.env.local` SMTP settings
2. Verify Gmail App Password (not regular password)
3. Check server logs for errors
4. Test with curl: `curl -X POST http://localhost:3000/api/send-reminders -H "Authorization: Bearer test-secret"`

### MongoDB Connection Error
1. Verify `MONGO_URI` in `.env.local`
2. Check MongoDB Atlas IP whitelist
3. Ensure credentials are correct
4. Test locally: `mongo "MONGO_URI"`

### API Not Responding
1. Ensure Node.js runtime is set on API routes
2. Check if server is running: `pnpm dev`
3. Look for errors in console output
4. Restart server: `pkill -f "pnpm dev" && pnpm dev`

## Important Notes

- **Seat Limit**: Library has 30 total seats (hardcoded in business logic)
- **Default Loan Period**: 14 days (if not specified)
- **Default Reservation**: 30 days (if not specified)
- **Password Hashing**: All admin passwords are bcrypt-hashed before storage
- **Email Verification**: Required for students and admins
- **Automatic Status Updates**: Membership status auto-updates based on dates
- **Overdue Books**: Status changes to "overdue" when due date passes

## API Rate Limiting

Not currently implemented. For production, consider adding:
- Redis-based rate limiting
- IP-based throttling
- Per-user limits

## Security Considerations

- ✅ Password hashing (bcrypt)
- ✅ Email verification required
- ✅ HTTPS ready (Vercel)
- ✅ Environment variables for secrets
- ⚠️ Add rate limiting for production
- ⚠️ Add CORS configuration
- ⚠️ Add input validation/sanitization
- ⚠️ Implement audit logging

## Support & Documentation

- **API Details**: See `API_DOCUMENTATION.md`
- **Setup Guide**: See `SETUP_GUIDE.md`
- **Next.js Docs**: https://nextjs.org
- **MongoDB Docs**: https://docs.mongodb.com
- **NextAuth Docs**: https://authjs.dev

## License

MIT

---

Built with ❤️ for Library Management
