# Quick Reference Guide

## Installation (30 seconds)
```bash
cd backend
npm install
```

## Configuration (1 minute)
Edit `.env`:
```env
MONGO_URI=mongodb://localhost:27017/ats_database
JWT_SECRET=your_secret_key_here
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
PORT=5000
```

## Start Server
```bash
npm run dev
```

## Test API
```bash
curl http://localhost:5000/api/health
```

## Create Test Users

### Admin
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@test.com","password":"admin123","role":"admin"}'
```

### Recruiter
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Recruiter","email":"recruiter@test.com","password":"recruiter123","role":"recruiter"}'
```

### Applicant
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Applicant","email":"applicant@test.com","password":"applicant123","role":"applicant"}'
```

## Common Commands

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"recruiter@test.com","password":"recruiter123"}'
```

### Create Job (Recruiter)
```bash
curl -X POST http://localhost:5000/api/jobs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"title":"Software Engineer","description":"Great job","location":"Remote","skillsRequired":["JavaScript"]}'
```

### Apply to Job (Applicant)
```bash
curl -X POST http://localhost:5000/api/applications/JOB_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Update Status (Recruiter)
```bash
curl -X PUT http://localhost:5000/api/applications/APP_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"status":"shortlisted","recruiterFeedback":"Great candidate"}'
```

## API Endpoints Summary

### Auth
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Jobs
- `GET /api/jobs` - All jobs (public)
- `GET /api/jobs/:id` - Single job
- `POST /api/jobs` - Create (recruiter)
- `PUT /api/jobs/:id` - Update (recruiter)
- `DELETE /api/jobs/:id` - Delete (recruiter)
- `GET /api/jobs/my/jobs` - My jobs (recruiter)

### Applications
- `POST /api/applications/:jobId` - Apply (applicant)
- `GET /api/applications/my` - My applications (applicant)
- `GET /api/applications/job/:jobId` - Job applications (recruiter)
- `PUT /api/applications/:id/status` - Update status (recruiter)

### Users
- `GET /api/users` - All users (admin)
- `PUT /api/users/:id/status` - Update status (admin)
- `GET /api/users/profile` - My profile (applicant)
- `PUT /api/users/profile` - Update profile (applicant)
- `POST /api/users/resume` - Upload resume (applicant)
- `GET /api/users/applicant/:id` - Applicant details (recruiter)

### Reports
- `GET /api/reports/summary` - Dashboard data (admin)

## Status Workflow
```
applied → shortlisted → interview → selected/rejected
```

## Roles
- **admin** - Manage users, view all data
- **recruiter** - Create jobs, manage applications
- **applicant** - Apply to jobs, manage profile

## File Upload
- Endpoint: `POST /api/users/resume`
- Formats: PDF, DOC, DOCX
- Max size: 5MB
- Field name: `resume`

## Email Notifications
Sent automatically for:
- Application received
- Status updated
- Interview invitation

## Error Codes
- `200` - Success
- `201` - Created
- `400` - Bad request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not found
- `500` - Server error

## Environment Variables
```env
MONGO_URI          # MongoDB connection string
JWT_SECRET         # JWT signing secret
EMAIL_USER         # Email address for notifications
EMAIL_PASS         # Email password/app password
PORT               # Server port (default: 5000)
NODE_ENV           # development/production
```

## Troubleshooting

### MongoDB Connection Error
```bash
# Start MongoDB
mongod

# Or use Atlas connection string
MONGO_URI=mongodb+srv://...
```

### Email Not Sending
- Use Gmail App Password (not regular password)
- Enable 2FA on Gmail
- Check EMAIL_USER and EMAIL_PASS

### JWT Error
- Check Authorization header: `Bearer <token>`
- Verify JWT_SECRET is set
- Token expires after 30 days

### Permission Denied
- Check user role
- Verify token is valid
- Ensure user is active

## Frontend Integration

```javascript
// API Base URL
const API_URL = 'http://localhost:5000/api';

// Login
const response = await fetch(`${API_URL}/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});
const data = await response.json();
localStorage.setItem('token', data.data.token);

// Protected Request
const response = await fetch(`${API_URL}/jobs`, {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
});
```

## Database Schema

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: 'admin' | 'recruiter' | 'applicant',
  isActive: Boolean,
  createdAt: Date
}
```

### Job
```javascript
{
  title: String,
  description: String,
  skillsRequired: [String],
  experienceRequired: String,
  location: String,
  salaryRange: String,
  jobType: 'full-time' | 'part-time' | 'contract' | 'internship',
  recruiterId: ObjectId,
  status: 'open' | 'closed',
  createdAt: Date
}
```

### Application
```javascript
{
  jobId: ObjectId,
  applicantId: ObjectId,
  status: 'applied' | 'shortlisted' | 'interview' | 'rejected' | 'selected',
  recruiterFeedback: String,
  statusHistory: [{ status, updatedAt, updatedBy }],
  appliedAt: Date
}
```

### ApplicantProfile
```javascript
{
  userId: ObjectId,
  skills: [String],
  education: String,
  experience: String,
  resumeUrl: String,
  createdAt: Date
}
```

## Production Checklist
- [ ] Change JWT_SECRET
- [ ] Use MongoDB Atlas
- [ ] Configure CORS
- [ ] Enable HTTPS
- [ ] Set up monitoring
- [ ] Configure backups
- [ ] Add rate limiting
- [ ] Set up logging
- [ ] Test all endpoints
- [ ] Update frontend API URL

## Support Files
- `README.md` - Complete documentation
- `SETUP_GUIDE.md` - Detailed setup instructions
- `API_TESTING.md` - API testing examples
- `DEPLOYMENT.md` - Production deployment guide
- `QUICK_REFERENCE.md` - This file

## Need Help?
1. Check README.md for detailed docs
2. Review SETUP_GUIDE.md for setup issues
3. See API_TESTING.md for endpoint examples
4. Read DEPLOYMENT.md for production deployment
