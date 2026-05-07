# Library Management System - API Documentation

## Overview
This document provides complete API reference for the Library Management System admin dashboard with MongoDB integration and email functionality.

## Base URL
```
http://localhost:3000/api
```

## Environment Variables Required
```env
MONGO_URI=mongodb+srv://...
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM=Library Management <noreply@library.com>
ADMIN_EMAIL=admin@library.com
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key
CRON_SECRET=test-secret (for reminders endpoint)
```

---

## STUDENTS API

### 1. Get All Students
**Endpoint:** `GET /students`

**Query Parameters:**
- `search` (optional): Search by name or email
- `status` (optional): Filter by payment status (paid/unpaid/pending)

**Example:**
```bash
curl http://localhost:3000/api/students?search=john&status=paid
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "9876543210",
      "paymentStatus": "paid",
      "membershipEndDate": "2025-12-31T00:00:00.000Z",
      "membershipStatus": "active",
      "emailVerified": true,
      "createdAt": "2024-05-05T10:00:00.000Z"
    }
  ]
}
```

---

### 2. Add New Student
**Endpoint:** `POST /students`

**Request Body:**
```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "9123456789",
  "membershipEndDate": "2025-12-31",
  "paymentStatus": "paid"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Student added successfully. Verification email sent.",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "emailVerified": false
  }
}
```

---

### 3. Get Single Student
**Endpoint:** `GET /students/[id]`

**Example:**
```bash
curl http://localhost:3000/api/students/507f1f77bcf86cd799439011
```

---

### 4. Update Student (Payment Status, Membership Date, etc.)
**Endpoint:** `PUT /students/[id]`

**Request Body (all fields optional):**
```json
{
  "paymentStatus": "paid",
  "membershipEndDate": "2025-12-31",
  "membershipStatus": "active",
  "name": "John Updated",
  "phone": "9876543210"
}
```

**Example - Change payment status:**
```bash
curl -X PUT http://localhost:3000/api/students/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -d '{"paymentStatus": "paid"}'
```

---

### 5. Delete Student
**Endpoint:** `DELETE /students/[id]`

**Example:**
```bash
curl -X DELETE http://localhost:3000/api/students/507f1f77bcf86cd799439011
```

---

## BOOKS API

### 1. Get All Books
**Endpoint:** `GET /books`

**Query Parameters:**
- `search` (optional): Search by title, author, or student name
- `status` (optional): Filter by status (available/issued/returned/overdue)

**Example:**
```bash
curl http://localhost:3000/api/books?status=issued
```

---

### 2. Issue Book to Student
**Endpoint:** `POST /books`

**Request Body:**
```json
{
  "title": "Introduction to Algorithms",
  "author": "Cormen et al",
  "isbn": "978-0-262-03384-8",
  "studentId": "507f1f77bcf86cd799439011",
  "dueDate": "2025-05-19",
  "notes": "Reference book for algorithms course"
}
```

**Note:** `dueDate` is optional. If not provided, defaults to 14 days from now.

**Response:**
```json
{
  "success": true,
  "message": "Book issued successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439020",
    "title": "Introduction to Algorithms",
    "studentId": "507f1f77bcf86cd799439011",
    "studentName": "John Doe",
    "status": "issued",
    "issuedDate": "2025-05-05T10:00:00.000Z",
    "dueDate": "2025-05-19T00:00:00.000Z"
  }
}
```

---

### 3. Update Book Status (Return, Extend, Mark Overdue)
**Endpoint:** `PUT /books/[id]`

**Request Body (all fields optional):**
```json
{
  "status": "returned",
  "dueDate": "2025-05-26",
  "notes": "Book condition: good"
}
```

**Example - Return a book:**
```bash
curl -X PUT http://localhost:3000/api/books/507f1f77bcf86cd799439020 \
  -H "Content-Type: application/json" \
  -d '{"status": "returned"}'
```

---

### 4. Delete Book
**Endpoint:** `DELETE /books/[id]`

---

## SEATS API

### 1. Get All Seats
**Endpoint:** `GET /seats`

**Query Parameters:**
- `search` (optional): Search by student name or email
- `status` (optional): Filter by status (available/reserved/occupied)

**Response includes statistics:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439030",
      "seatNumber": 1,
      "status": "reserved",
      "studentId": "507f1f77bcf86cd799439011",
      "studentName": "John Doe",
      "studentEmail": "john@example.com",
      "reservedDate": "2025-05-05T10:00:00.000Z",
      "reservedUntil": "2025-06-04T10:00:00.000Z"
    }
  ],
  "stats": {
    "total": 30,
    "available": 15,
    "reserved": 10,
    "occupied": 5
  }
}
```

---

### 2. Add New Seat
**Endpoint:** `POST /seats`

**Request Body:**
```json
{
  "seatNumber": 1,
  "status": "available",
  "studentId": "507f1f77bcf86cd799439011",
  "reservedUntil": "2025-06-04",
  "notes": "Premium seat near window"
}
```

**Note:** If `studentId` is provided, seat automatically becomes "reserved". If `reservedUntil` not provided, defaults to 30 days from now.

---

### 3. Update Seat (Reserve/Release/Change Student)
**Endpoint:** `PUT /seats/[id]`

**Request Body (all fields optional):**
```json
{
  "status": "available",
  "studentId": "507f1f77bcf86cd799439012",
  "reservedUntil": "2025-06-15",
  "notes": "Updated notes"
}
```

**Example - Reserve seat for student:**
```bash
curl -X PUT http://localhost:3000/api/seats/507f1f77bcf86cd799439030 \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": "507f1f77bcf86cd799439012",
    "reservedUntil": "2025-06-15"
  }'
```

**Example - Release seat (make available):**
```bash
curl -X PUT http://localhost:3000/api/seats/507f1f77bcf86cd799439030 \
  -H "Content-Type: application/json" \
  -d '{"status": "available"}'
```

---

### 4. Delete Seat
**Endpoint:** `DELETE /seats/[id]`

---

## EMAIL & AUTHENTICATION API

### 1. Verify Student Email
**Endpoint:** `GET /verify-email?token=TOKEN&email=EMAIL`

Automatically called via link in verification email. Redirects to `/email-verified?success=true`

---

### 2. Send Subscription Reminders (Cron Job)
**Endpoint:** `POST /send-reminders`

**Headers:**
```
Authorization: Bearer test-secret
```

**Request Body:** Empty

**Example:**
```bash
curl -X POST http://localhost:3000/api/send-reminders \
  -H "Authorization: Bearer test-secret" \
  -H "Content-Type: application/json"
```

**Response:**
```json
{
  "success": true,
  "message": "Sent 5 subscription reminders",
  "details": {
    "expiringCount": 3,
    "expiredCount": 2,
    "sentCount": 5
  }
}
```

**What it does:**
- Finds students with subscriptions expiring in 1-7 days and sends reminder email
- Finds students with expired subscriptions and sends expiration notice
- Marks students as "reminder sent" to avoid duplicate emails

---

### 3. Admin Registration
**Endpoint:** `POST /admin/register`

**Request Body:**
```json
{
  "email": "newadmin@library.com",
  "password": "securePassword123",
  "name": "New Admin"
}
```

---

### 4. Admin Login
**Endpoint:** `POST /admin/login`

**Request Body:**
```json
{
  "email": "admin@library.com",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "emailVerified": true,
  "admin": {
    "id": "507f1f77bcf86cd799439011",
    "email": "admin@library.com",
    "name": "Admin User"
  }
}
```

---

### 5. Verify Admin Email
**Endpoint:** `GET /verify-admin?token=TOKEN&email=EMAIL`

Automatically called via link in verification email. Redirects to `/admin-email-verified?success=true`

---

## WORKFLOW EXAMPLES

### Example 1: Add a Student and Issue a Book

```bash
# 1. Add student
STUDENT_ID=$(curl -X POST http://localhost:3000/api/students \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "phone": "9876543210",
    "membershipEndDate": "2025-12-31",
    "paymentStatus": "paid"
  }' | jq -r '.data._id')

# 2. Issue book to student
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

---

### Example 2: Reserve a Seat for a Student

```bash
# 1. Get student ID (or use existing)
STUDENT_ID="507f1f77bcf86cd799439011"

# 2. Create seat and reserve for student
curl -X POST http://localhost:3000/api/seats \
  -H "Content-Type: application/json" \
  -d "{
    \"seatNumber\": 5,
    \"studentId\": \"$STUDENT_ID\",
    \"reservedUntil\": \"2025-06-05\"
  }"
```

---

### Example 3: Update Payment Status

```bash
curl -X PUT http://localhost:3000/api/students/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -d '{
    "paymentStatus": "paid",
    "membershipEndDate": "2025-12-31"
  }'
```

---

### Example 4: Return a Book

```bash
curl -X PUT http://localhost:3000/api/books/507f1f77bcf86cd799439020 \
  -H "Content-Type: application/json" \
  -d '{"status": "returned"}'
```

---

## Error Responses

All endpoints follow this error format:

```json
{
  "success": false,
  "error": "Description of error"
}
```

**Common errors:**
- `400 Bad Request` - Missing required fields
- `401 Unauthorized` - Invalid auth token for protected endpoints
- `404 Not Found` - Resource doesn't exist
- `500 Internal Server Error` - Server error (check logs)

---

## Database Models

### Student
```
{
  name: String (required)
  email: String (required, unique)
  phone: String (required)
  paymentStatus: String ('paid'|'unpaid'|'pending')
  membershipEndDate: Date (required)
  membershipStatus: String ('active'|'inactive'|'expired')
  emailVerified: Boolean
  verificationToken: String
  subscriptionReminderSent: Boolean
  subscriptionExpiredReminderSent: Boolean
  timestamps: { createdAt, updatedAt }
}
```

### Book
```
{
  title: String (required)
  author: String (required)
  isbn: String
  status: String ('available'|'issued'|'returned'|'overdue')
  studentId: ObjectId (ref: Student)
  studentName: String
  studentEmail: String
  issuedDate: Date
  dueDate: Date
  returnedDate: Date
  notes: String
  timestamps: { createdAt, updatedAt }
}
```

### Seat
```
{
  seatNumber: Number (required, unique)
  status: String ('available'|'reserved'|'occupied')
  studentId: ObjectId (ref: Student)
  studentName: String
  studentEmail: String
  reservedDate: Date
  reservedUntil: Date
  notes: String
  timestamps: { createdAt, updatedAt }
}
```

### Admin
```
{
  email: String (required, unique)
  password: String (hashed)
  name: String (required)
  emailVerified: Boolean
  verificationToken: String
  verificationTokenExpiry: Date
  createdAt: Date
}
```

---

## Email Templates

### Student Verification Email
Sent when adding a new student. Contains link to verify email.

### Subscription Ending Email
Sent 1-7 days before subscription expires. Contains renewal link.

### Subscription Expired Email
Sent when subscription has expired. Contains renewal link.

### Admin Verification Email
Sent when admin registers or logs in without verified email.

---

## Setting Up Cron Job for Reminders

To automatically send subscription reminders, set up a cron job that calls:

```
POST http://your-domain.com/api/send-reminders
Headers: Authorization: Bearer YOUR_CRON_SECRET
```

**Recommended schedule:** Every day at 9 AM

**Using a service like EasyCron or Vercel Cron:**
```
URL: https://your-domain.com/api/send-reminders
Method: POST
Headers: Authorization: Bearer test-secret
Schedule: 0 9 * * * (daily at 9 AM)
```

---

## Notes

- All timestamps are in ISO 8601 format (UTC)
- MongoDB ObjectIds are returned as strings
- Passwords are hashed with bcrypt before storage
- Email verification tokens expire in 24 hours
- Seat reservations default to 30 days
- Book loans default to 14 days
- Dates are compared with server time (UTC)

---

## Testing with cURL

All examples in this documentation use cURL. You can test endpoints directly from terminal:

```bash
# List all students
curl http://localhost:3000/api/students

# Add student (pretty print with jq)
curl -X POST http://localhost:3000/api/students \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","phone":"1234567890","membershipEndDate":"2025-12-31"}' | jq

# Filter students
curl http://localhost:3000/api/students?search=john | jq '.data[0].name'
```

---

## Troubleshooting

### Email not sending
1. Check SMTP credentials in .env.local
2. Verify SMTP_HOST and SMTP_PORT are correct
3. Check email/password for typos
4. For Gmail: Use app-specific password, not regular password
5. Check server logs: `pnpm dev` output

### MongoDB connection error
1. Verify MONGO_URI in .env.local is correct
2. Check internet connection
3. Verify MongoDB Atlas IP whitelist (allow 0.0.0.0/0 for development)
4. Check credentials in connection string

### Student not found when issuing book
1. Ensure `studentId` is correct ObjectId format
2. Verify student exists: `GET /students`
3. Check student ID in response from POST /students

### Seat reservation not working
1. Ensure student exists
2. Check seat number is not already used
3. Verify `reservedUntil` date is in future (or omit for default 30 days)

---

## Support

For issues or questions, check the logs in the console where you ran `pnpm dev`.
