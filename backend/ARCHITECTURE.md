# System Architecture

## Overview

The Smart Recruitment & ATS Backend follows a clean MVC (Model-View-Controller) architecture with clear separation of concerns.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT (Frontend)                        │
│                    React + TypeScript + Vite                     │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP/HTTPS
                             │ JSON
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                         EXPRESS SERVER                           │
│                         (server.js)                              │
├─────────────────────────────────────────────────────────────────┤
│  Middleware Layer                                                │
│  ├─ CORS                                                         │
│  ├─ Body Parser                                                  │
│  ├─ Auth Middleware (JWT Verification)                          │
│  ├─ Role Middleware (RBAC)                                      │
│  └─ Error Handler                                                │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                         ROUTES LAYER                             │
├─────────────────────────────────────────────────────────────────┤
│  /api/auth          → authRoutes.js                             │
│  /api/jobs          → jobRoutes.js                              │
│  /api/applications  → applicationRoutes.js                      │
│  /api/users         → userRoutes.js                             │
│  /api/reports       → reportRoutes.js                           │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      CONTROLLERS LAYER                           │
├─────────────────────────────────────────────────────────────────┤
│  authController.js       → Authentication logic                  │
│  jobController.js        → Job management logic                  │
│  applicationController.js → Application workflow logic           │
│  userController.js       → User & profile logic                  │
│  reportController.js     → Admin dashboard logic                 │
└────────────────────────────┬────────────────────────────────────┘
                             │
                ┌────────────┴────────────┐
                ▼                         ▼
┌──────────────────────────┐  ┌──────────────────────────┐
│    MODELS LAYER          │  │    SERVICES LAYER        │
├──────────────────────────┤  ├──────────────────────────┤
│  User.js                 │  │  emailService.js         │
│  ApplicantProfile.js     │  │  - sendConfirmation()    │
│  Job.js                  │  │  - sendStatusUpdate()    │
│  Application.js          │  │  - sendInterview()       │
└──────────┬───────────────┘  └──────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────────────────────────────┐
│                      DATABASE LAYER                              │
│                      MongoDB + Mongoose                          │
├─────────────────────────────────────────────────────────────────┤
│  Collections:                                                    │
│  ├─ users                                                        │
│  ├─ applicantprofiles                                           │
│  ├─ jobs                                                         │
│  └─ applications                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Request Flow

### Example: Applicant Applies to Job

```
1. Frontend
   └─> POST /api/applications/:jobId
       Headers: { Authorization: Bearer <token> }

2. Express Server
   └─> CORS Middleware ✓
   └─> Body Parser ✓
   └─> Auth Middleware
       ├─> Verify JWT token
       ├─> Extract user from token
       └─> Attach user to req.user ✓

3. Routes Layer
   └─> applicationRoutes.js
       ├─> Check role: applicant ✓
       └─> Call controller

4. Controller Layer
   └─> applicationController.applyToJob()
       ├─> Validate job exists
       ├─> Check job is open
       ├─> Check for duplicate application
       ├─> Create application record
       └─> Send confirmation email

5. Models Layer
   └─> Application.create()
       └─> Save to MongoDB

6. Services Layer
   └─> emailService.sendApplicationConfirmation()
       └─> Send email via Nodemailer

7. Response
   └─> {
         success: true,
         message: "Application submitted successfully",
         data: { application }
       }
```

## Data Flow Diagram

```
┌──────────────┐
│   Frontend   │
└──────┬───────┘
       │ 1. HTTP Request (JSON)
       ▼
┌──────────────┐
│  Middleware  │ 2. Validate, Authenticate, Authorize
└──────┬───────┘
       │ 3. Validated Request
       ▼
┌──────────────┐
│    Routes    │ 4. Route to Controller
└──────┬───────┘
       │ 5. Execute Business Logic
       ▼
┌──────────────┐
│ Controllers  │ 6. Process Request
└──────┬───────┘
       │ 7. Database Operations
       ▼
┌──────────────┐
│    Models    │ 8. CRUD Operations
└──────┬───────┘
       │ 9. Query/Update
       ▼
┌──────────────┐
│   MongoDB    │ 10. Store/Retrieve Data
└──────┬───────┘
       │ 11. Data
       ▼
┌──────────────┐
│ Controllers  │ 12. Format Response
└──────┬───────┘
       │ 13. JSON Response
       ▼
┌──────────────┐
│   Frontend   │ 14. Display to User
└──────────────┘
```

## Authentication Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                      REGISTRATION FLOW                           │
└─────────────────────────────────────────────────────────────────┘

User Input (name, email, password, role)
    │
    ▼
POST /api/auth/register
    │
    ▼
Validate Input (express-validator)
    │
    ▼
Check if User Exists
    │
    ├─> Exists? → Return Error
    │
    └─> Not Exists
        │
        ▼
    Hash Password (bcrypt)
        │
        ▼
    Create User in Database
        │
        ├─> If role = applicant
        │   └─> Create ApplicantProfile
        │
        ▼
    Generate JWT Token
        │
        ▼
    Return { user, token }

┌─────────────────────────────────────────────────────────────────┐
│                         LOGIN FLOW                               │
└─────────────────────────────────────────────────────────────────┘

User Input (email, password)
    │
    ▼
POST /api/auth/login
    │
    ▼
Find User by Email
    │
    ├─> Not Found? → Return Error
    │
    └─> Found
        │
        ▼
    Check if Active
        │
        ├─> Inactive? → Return Error
        │
        └─> Active
            │
            ▼
        Compare Password (bcrypt)
            │
            ├─> Invalid? → Return Error
            │
            └─> Valid
                │
                ▼
            Generate JWT Token
                │
                ▼
            Return { user, token }

┌─────────────────────────────────────────────────────────────────┐
│                    PROTECTED ROUTE FLOW                          │
└─────────────────────────────────────────────────────────────────┘

Request with Authorization Header
    │
    ▼
Extract Token from Header
    │
    ├─> No Token? → Return 401
    │
    └─> Token Present
        │
        ▼
    Verify JWT Token
        │
        ├─> Invalid? → Return 401
        │
        └─> Valid
            │
            ▼
        Get User from Database
            │
            ├─> Not Found? → Return 401
            │
            └─> Found
                │
                ▼
            Check if Active
                │
                ├─> Inactive? → Return 401
                │
                └─> Active
                    │
                    ▼
                Attach User to Request
                    │
                    ▼
                Check Role Authorization
                    │
                    ├─> Not Authorized? → Return 403
                    │
                    └─> Authorized
                        │
                        ▼
                    Execute Controller
```

## Application Status Workflow

```
┌─────────────────────────────────────────────────────────────────┐
│                  APPLICATION STATUS FLOW                         │
└─────────────────────────────────────────────────────────────────┘

                        ┌─────────────┐
                        │   APPLIED   │ ← Initial Status
                        └──────┬──────┘
                               │
                ┌──────────────┴──────────────┐
                │                             │
                ▼                             ▼
        ┌───────────────┐            ┌──────────────┐
        │ SHORTLISTED   │            │   REJECTED   │
        └───────┬───────┘            └──────────────┘
                │
                │
                ▼
        ┌───────────────┐
        │  INTERVIEW    │
        └───────┬───────┘
                │
        ┌───────┴────────┐
        │                │
        ▼                ▼
┌──────────────┐  ┌──────────────┐
│   SELECTED   │  │   REJECTED   │
└──────────────┘  └──────────────┘

Status Transitions:
✓ applied → shortlisted
✓ applied → rejected
✓ shortlisted → interview
✓ shortlisted → rejected
✓ interview → selected
✓ interview → rejected

Email Notifications:
• applied → Confirmation email
• shortlisted → Status update email
• interview → Interview invitation email
• selected → Congratulations email
• rejected → Status update email
```

## Role-Based Access Control (RBAC)

```
┌─────────────────────────────────────────────────────────────────┐
│                         ADMIN ROLE                               │
├─────────────────────────────────────────────────────────────────┤
│  ✓ View all users                                               │
│  ✓ Activate/deactivate users                                    │
│  ✓ View all jobs                                                │
│  ✓ View all applications                                        │
│  ✓ Access admin dashboard                                       │
│  ✓ View system reports                                          │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                      RECRUITER ROLE                              │
├─────────────────────────────────────────────────────────────────┤
│  ✓ Create job postings                                          │
│  ✓ Update own jobs                                              │
│  ✓ Delete own jobs                                              │
│  ✓ View applications for own jobs                               │
│  ✓ Update application status                                    │
│  ✓ View applicant profiles                                      │
│  ✓ Add recruiter feedback                                       │
│  ✗ Cannot access other recruiters' jobs                         │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                     APPLICANT ROLE                               │
├─────────────────────────────────────────────────────────────────┤
│  ✓ Browse all open jobs                                         │
│  ✓ Apply to jobs                                                │
│  ✓ View own applications                                        │
│  ✓ Update own profile                                           │
│  ✓ Upload resume                                                │
│  ✗ Cannot apply to same job twice                               │
│  ✗ Cannot view other applicants                                 │
│  ✗ Cannot create jobs                                           │
└─────────────────────────────────────────────────────────────────┘
```

## Database Schema Relationships

```
┌──────────────────────┐
│       User           │
│──────────────────────│
│ _id (PK)            │
│ name                │
│ email (unique)      │
│ password (hashed)   │
│ role                │
│ isActive            │
│ createdAt           │
└──────────┬───────────┘
           │
           │ 1:1 (if applicant)
           │
           ▼
┌──────────────────────┐
│  ApplicantProfile    │
│──────────────────────│
│ _id (PK)            │
│ userId (FK) ────────┘
│ skills[]            │
│ education           │
│ experience          │
│ resumeUrl           │
│ createdAt           │
└─────────────────────┘

┌──────────────────────┐
│       User           │
│──────────────────────│
│ _id (PK)            │
│ role: recruiter     │
└──────────┬───────────┘
           │
           │ 1:N
           │
           ▼
┌──────────────────────┐
│        Job           │
│──────────────────────│
│ _id (PK)            │
│ title               │
│ description         │
│ skillsRequired[]    │
│ location            │
│ recruiterId (FK) ───┘
│ status              │
│ createdAt           │
└──────────┬───────────┘
           │
           │ 1:N
           │
           ▼
┌──────────────────────┐
│    Application       │
│──────────────────────│
│ _id (PK)            │
│ jobId (FK) ─────────┘
│ applicantId (FK) ───┐
│ status              │
│ recruiterFeedback   │
│ statusHistory[]     │
│ appliedAt           │
└─────────────────────┘
           │
           │ N:1
           │
           ▼
┌──────────────────────┐
│       User           │
│──────────────────────│
│ _id (PK)            │
│ role: applicant     │
└─────────────────────┘
```

## Security Layers

```
┌─────────────────────────────────────────────────────────────────┐
│                      SECURITY LAYERS                             │
└─────────────────────────────────────────────────────────────────┘

Layer 1: Network Security
├─ CORS Configuration
├─ HTTPS (Production)
└─ Rate Limiting (Optional)

Layer 2: Authentication
├─ JWT Token Verification
├─ Token Expiration (30 days)
└─ Password Hashing (bcrypt, 10 rounds)

Layer 3: Authorization
├─ Role-Based Access Control
├─ Resource Ownership Validation
└─ Permission Checks

Layer 4: Input Validation
├─ Express Validator
├─ Schema Validation (Mongoose)
└─ File Type/Size Restrictions

Layer 5: Data Protection
├─ Password Never Returned
├─ Sensitive Data Excluded
└─ MongoDB Injection Prevention

Layer 6: Error Handling
├─ Centralized Error Handler
├─ Sanitized Error Messages
└─ Stack Traces (Dev Only)
```

## File Upload Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                      RESUME UPLOAD FLOW                          │
└─────────────────────────────────────────────────────────────────┘

User Selects File
    │
    ▼
POST /api/users/resume
    │
    ▼
Multer Middleware
    │
    ├─> Check File Type (PDF, DOC, DOCX)
    │   └─> Invalid? → Return Error
    │
    ├─> Check File Size (Max 5MB)
    │   └─> Too Large? → Return Error
    │
    └─> Valid
        │
        ▼
    Generate Unique Filename
        │
        ▼
    Save to uploads/resumes/
        │
        ▼
    Update ApplicantProfile
        │
        └─> resumeUrl = /uploads/resumes/filename.pdf
        │
        ▼
    Return { resumeUrl }
```

## Email Notification Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                   EMAIL NOTIFICATION FLOW                        │
└─────────────────────────────────────────────────────────────────┘

Trigger Event (Application/Status Update)
    │
    ▼
emailService.send*()
    │
    ├─> Get Applicant Email
    ├─> Get Job Details
    ├─> Format Email Content
    │
    ▼
Nodemailer Transport
    │
    ├─> Connect to Gmail SMTP
    ├─> Authenticate
    │
    ▼
Send Email
    │
    ├─> Success → Log Success
    └─> Error → Log Error (Don't fail request)
```

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    PRODUCTION ARCHITECTURE                       │
└─────────────────────────────────────────────────────────────────┘

                    ┌──────────────┐
                    │    Users     │
                    └──────┬───────┘
                           │ HTTPS
                           ▼
                    ┌──────────────┐
                    │  Load        │
                    │  Balancer    │
                    └──────┬───────┘
                           │
            ┌──────────────┴──────────────┐
            │                             │
            ▼                             ▼
    ┌───────────────┐           ┌───────────────┐
    │  Backend      │           │  Backend      │
    │  Instance 1   │           │  Instance 2   │
    └───────┬───────┘           └───────┬───────┘
            │                           │
            └──────────┬────────────────┘
                       │
                       ▼
            ┌──────────────────┐
            │  MongoDB Atlas   │
            │  (Replica Set)   │
            └──────────────────┘
```

## Technology Stack

```
┌─────────────────────────────────────────────────────────────────┐
│                      TECHNOLOGY STACK                            │
└─────────────────────────────────────────────────────────────────┘

Runtime Environment
└─ Node.js (v14+)

Web Framework
└─ Express.js (4.18.2)

Database
├─ MongoDB (NoSQL)
└─ Mongoose (ODM)

Authentication
├─ JWT (jsonwebtoken)
└─ bcrypt (Password Hashing)

File Upload
└─ Multer

Email Service
└─ Nodemailer

Validation
└─ Express Validator

Security
├─ CORS
├─ Helmet (Optional)
└─ Rate Limiting (Optional)

Development
└─ Nodemon (Auto-restart)
```

## Performance Considerations

```
┌─────────────────────────────────────────────────────────────────┐
│                   PERFORMANCE OPTIMIZATIONS                      │
└─────────────────────────────────────────────────────────────────┘

Database Level
├─ Indexes on frequently queried fields
│  ├─ User.email (unique)
│  ├─ Job.status
│  ├─ Application.jobId + applicantId (unique)
│  └─ Application.status
│
├─ Efficient population of related documents
└─ Connection pooling (Mongoose default)

Application Level
├─ Async/await for non-blocking operations
├─ Error handling to prevent crashes
├─ Input validation to reduce invalid requests
└─ File size limits to prevent memory issues

Future Enhancements
├─ Caching (Redis)
├─ Pagination for large datasets
├─ Query optimization
└─ CDN for static files
```

---

This architecture ensures:
- ✅ Scalability
- ✅ Maintainability
- ✅ Security
- ✅ Performance
- ✅ Reliability
