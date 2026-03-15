# Smart Recruitment & Applicant Tracking System - Backend

Production-ready backend API built with Node.js, Express, and MongoDB following clean MVC architecture.

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **Nodemailer** - Email notifications
- **Multer** - File upload (resumes)
- **Express Validator** - Input validation

## Features

✅ Role-based access control (Admin, Recruiter, Applicant)
✅ JWT authentication
✅ Password hashing with bcrypt
✅ Resume upload system
✅ Email notifications
✅ Application status workflow
✅ Duplicate application prevention
✅ Job ownership validation
✅ Centralized error handling
✅ Input validation

## Installation

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- Gmail account (for email notifications)

### Setup Steps

1. **Navigate to backend folder**
```bash
cd backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**

Edit `.env` file:
```env
MONGO_URI=mongodb://localhost:27017/ats_database
JWT_SECRET=your_secure_jwt_secret_key
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
PORT=5000
NODE_ENV=development
```

**Gmail Setup:**
- Enable 2-factor authentication
- Generate App Password: Google Account → Security → App passwords
- Use the generated password in EMAIL_PASS

4. **Start MongoDB**

Local MongoDB:
```bash
mongod
```

Or use MongoDB Atlas (cloud)

5. **Run the server**

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

Server will run on: `http://localhost:5000`

## API Endpoints

### Authentication
```
POST   /api/auth/register    - Register new user
POST   /api/auth/login       - Login user
GET    /api/auth/me          - Get current user (Protected)
```

### Jobs
```
GET    /api/jobs             - Get all jobs (Public)
GET    /api/jobs/:id         - Get single job (Public)
POST   /api/jobs             - Create job (Recruiter)
PUT    /api/jobs/:id         - Update job (Recruiter)
DELETE /api/jobs/:id         - Delete job (Recruiter)
GET    /api/jobs/my/jobs     - Get recruiter's jobs (Recruiter)
```

### Applications
```
POST   /api/applications/:jobId        - Apply to job (Applicant)
GET    /api/applications/my            - Get my applications (Applicant)
GET    /api/applications/job/:jobId    - Get job applications (Recruiter)
PUT    /api/applications/:id/status    - Update status (Recruiter)
```

### Users
```
GET    /api/users                - Get all users (Admin)
PUT    /api/users/:id/status     - Update user status (Admin)
GET    /api/users/profile        - Get applicant profile (Applicant)
PUT    /api/users/profile        - Update profile (Applicant)
POST   /api/users/resume         - Upload resume (Applicant)
GET    /api/users/applicant/:id  - Get applicant details (Recruiter)
```

### Reports
```
GET    /api/reports/summary      - Get admin dashboard data (Admin)
```

## Database Models

### User
- name, email, password (hashed), role, isActive, createdAt

### ApplicantProfile
- userId, skills[], education, experience, resumeUrl, createdAt

### Job
- title, description, skillsRequired[], experienceRequired, location, salaryRange, jobType, recruiterId, status, createdAt

### Application
- jobId, applicantId, status, recruiterFeedback, statusHistory[], appliedAt

## Application Status Workflow

```
applied → shortlisted → interview → selected/rejected
```

Valid transitions:
- `applied` → `shortlisted` or `rejected`
- `shortlisted` → `interview` or `rejected`
- `interview` → `selected` or `rejected`

## Email Notifications

Automated emails sent for:
1. **Application Received** - When applicant applies
2. **Status Updated** - When recruiter changes status
3. **Interview Invitation** - When status changes to interview

## Security Features

- Password hashing with bcrypt (10 salt rounds)
- JWT token authentication (30-day expiry)
- Role-based authorization middleware
- Duplicate application prevention
- Job ownership validation
- Input validation with express-validator
- CORS enabled
- File upload restrictions (PDF, DOC, DOCX only, 5MB max)

## Testing the API

### Using cURL

**Register:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"password123","role":"applicant"}'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

**Create Job (with token):**
```bash
curl -X POST http://localhost:5000/api/jobs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"title":"Software Engineer","description":"Great opportunity","location":"Remote","skillsRequired":["JavaScript","Node.js"]}'
```

### Using Postman

1. Import the API endpoints
2. Set Authorization header: `Bearer YOUR_JWT_TOKEN`
3. Test all endpoints

## Project Structure

```
backend/
├── config/
│   └── db.js                    # MongoDB connection
├── controllers/
│   ├── authController.js        # Authentication logic
│   ├── jobController.js         # Job management
│   ├── applicationController.js # Application workflow
│   ├── userController.js        # User & profile management
│   └── reportController.js      # Admin reports
├── models/
│   ├── User.js                  # User schema
│   ├── ApplicantProfile.js      # Profile schema
│   ├── Job.js                   # Job schema
│   └── Application.js           # Application schema
├── routes/
│   ├── authRoutes.js            # Auth endpoints
│   ├── jobRoutes.js             # Job endpoints
│   ├── applicationRoutes.js     # Application endpoints
│   ├── userRoutes.js            # User endpoints
│   └── reportRoutes.js          # Report endpoints
├── middleware/
│   ├── authMiddleware.js        # JWT verification
│   ├── roleMiddleware.js        # RBAC
│   └── errorMiddleware.js       # Error handling
├── services/
│   └── emailService.js          # Email notifications
├── utils/
│   └── generateToken.js         # JWT generation
├── uploads/
│   └── resumes/                 # Resume storage
├── .env                         # Environment variables
├── .gitignore
├── package.json
├── server.js                    # Entry point
└── README.md
```

## Frontend Integration

The backend is fully compatible with the existing React frontend. Update frontend API calls to:

```javascript
const API_URL = 'http://localhost:5000/api';

// Example: Login
const response = await fetch(`${API_URL}/auth/login`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ email, password })
});

const data = await response.json();
// Store token: localStorage.setItem('token', data.data.token);

// Example: Protected request
const response = await fetch(`${API_URL}/jobs`, {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

## Troubleshooting

**MongoDB Connection Error:**
- Ensure MongoDB is running
- Check MONGO_URI in .env
- For Atlas, whitelist your IP

**Email Not Sending:**
- Verify EMAIL_USER and EMAIL_PASS
- Use Gmail App Password (not regular password)
- Check Gmail security settings

**JWT Error:**
- Ensure JWT_SECRET is set in .env
- Check token format: `Bearer <token>`
- Verify token hasn't expired

## Production Deployment

1. Set `NODE_ENV=production` in .env
2. Use strong JWT_SECRET
3. Use MongoDB Atlas for database
4. Enable HTTPS
5. Set up proper CORS origins
6. Use environment-specific configs
7. Implement rate limiting
8. Add logging (Winston/Morgan)
9. Use PM2 for process management

## License

MIT
