# API Testing Guide

Complete API endpoint testing examples for the ATS Backend.

## Base URL
```
http://localhost:5000/api
```

## Authentication Endpoints

### 1. Register User
```bash
POST /api/auth/register

Body:
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "applicant"  // or "recruiter" or "admin"
}

Response:
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "applicant",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Login
```bash
POST /api/auth/login

Body:
{
  "email": "john@example.com",
  "password": "password123"
}

Response:
{
  "success": true,
  "message": "Login successful",
  "data": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "applicant",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 3. Get Current User
```bash
GET /api/auth/me

Headers:
Authorization: Bearer YOUR_JWT_TOKEN

Response:
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "applicant",
    "isActive": true
  }
}
```

## Job Endpoints

### 1. Get All Jobs (Public)
```bash
GET /api/jobs
GET /api/jobs?status=open
GET /api/jobs?location=Remote
GET /api/jobs?jobType=full-time
GET /api/jobs?search=engineer

Response:
{
  "success": true,
  "count": 10,
  "data": [
    {
      "_id": "...",
      "title": "Software Engineer",
      "description": "...",
      "skillsRequired": ["JavaScript", "Node.js"],
      "experienceRequired": "2-3 years",
      "location": "Remote",
      "salaryRange": "$70,000 - $90,000",
      "jobType": "full-time",
      "status": "open",
      "recruiterId": {...},
      "createdAt": "2024-03-11T10:00:00.000Z"
    }
  ]
}
```

### 2. Get Single Job
```bash
GET /api/jobs/:id

Response:
{
  "success": true,
  "data": {
    "_id": "...",
    "title": "Software Engineer",
    ...
  }
}
```

### 3. Create Job (Recruiter Only)
```bash
POST /api/jobs

Headers:
Authorization: Bearer RECRUITER_TOKEN

Body:
{
  "title": "Senior Software Engineer",
  "description": "We are looking for an experienced software engineer...",
  "skillsRequired": ["JavaScript", "Node.js", "React", "MongoDB"],
  "experienceRequired": "3-5 years",
  "location": "Remote",
  "salaryRange": "$80,000 - $120,000",
  "jobType": "full-time"
}

Response:
{
  "success": true,
  "message": "Job created successfully",
  "data": {...}
}
```

### 4. Update Job (Recruiter Only)
```bash
PUT /api/jobs/:id

Headers:
Authorization: Bearer RECRUITER_TOKEN

Body:
{
  "title": "Updated Title",
  "status": "closed"
}

Response:
{
  "success": true,
  "message": "Job updated successfully",
  "data": {...}
}
```

### 5. Delete Job (Recruiter Only)
```bash
DELETE /api/jobs/:id

Headers:
Authorization: Bearer RECRUITER_TOKEN

Response:
{
  "success": true,
  "message": "Job deleted successfully"
}
```

### 6. Get My Jobs (Recruiter Only)
```bash
GET /api/jobs/my/jobs

Headers:
Authorization: Bearer RECRUITER_TOKEN

Response:
{
  "success": true,
  "count": 5,
  "data": [...]
}
```

## Application Endpoints

### 1. Apply to Job (Applicant Only)
```bash
POST /api/applications/:jobId

Headers:
Authorization: Bearer APPLICANT_TOKEN

Response:
{
  "success": true,
  "message": "Application submitted successfully",
  "data": {
    "_id": "...",
    "jobId": "...",
    "applicantId": "...",
    "status": "applied",
    "statusHistory": [...],
    "appliedAt": "2024-03-11T10:00:00.000Z"
  }
}
```

### 2. Get My Applications (Applicant Only)
```bash
GET /api/applications/my

Headers:
Authorization: Bearer APPLICANT_TOKEN

Response:
{
  "success": true,
  "count": 3,
  "data": [
    {
      "_id": "...",
      "jobId": {
        "title": "Software Engineer",
        ...
      },
      "status": "applied",
      "appliedAt": "..."
    }
  ]
}
```

### 3. Get Job Applications (Recruiter Only)
```bash
GET /api/applications/job/:jobId

Headers:
Authorization: Bearer RECRUITER_TOKEN

Response:
{
  "success": true,
  "count": 15,
  "data": [
    {
      "_id": "...",
      "applicantId": {
        "name": "John Doe",
        "email": "john@example.com"
      },
      "applicantProfile": {
        "skills": ["JavaScript", "React"],
        "education": "BS Computer Science",
        "experience": "3 years",
        "resumeUrl": "/uploads/resumes/..."
      },
      "status": "applied",
      "appliedAt": "..."
    }
  ]
}
```

### 4. Update Application Status (Recruiter Only)
```bash
PUT /api/applications/:id/status

Headers:
Authorization: Bearer RECRUITER_TOKEN

Body:
{
  "status": "shortlisted",
  "recruiterFeedback": "Great profile! Moving to next round."
}

Valid status values:
- "shortlisted" (from applied)
- "interview" (from shortlisted)
- "selected" (from interview)
- "rejected" (from any status)

Response:
{
  "success": true,
  "message": "Application status updated successfully",
  "data": {...}
}
```

## User Endpoints

### 1. Get All Users (Admin Only)
```bash
GET /api/users
GET /api/users?role=applicant
GET /api/users?isActive=true

Headers:
Authorization: Bearer ADMIN_TOKEN

Response:
{
  "success": true,
  "count": 50,
  "data": [...]
}
```

### 2. Update User Status (Admin Only)
```bash
PUT /api/users/:id/status

Headers:
Authorization: Bearer ADMIN_TOKEN

Body:
{
  "isActive": false
}

Response:
{
  "success": true,
  "message": "User status updated successfully",
  "data": {...}
}
```

### 3. Get Applicant Profile (Applicant Only)
```bash
GET /api/users/profile

Headers:
Authorization: Bearer APPLICANT_TOKEN

Response:
{
  "success": true,
  "data": {
    "_id": "...",
    "userId": "...",
    "skills": ["JavaScript", "React", "Node.js"],
    "education": "BS Computer Science, MIT",
    "experience": "3 years at Tech Company",
    "resumeUrl": "/uploads/resumes/resume-123.pdf",
    "createdAt": "..."
  }
}
```

### 4. Update Applicant Profile (Applicant Only)
```bash
PUT /api/users/profile

Headers:
Authorization: Bearer APPLICANT_TOKEN

Body:
{
  "skills": ["JavaScript", "React", "Node.js", "MongoDB"],
  "education": "BS Computer Science, MIT, 2020",
  "experience": "3 years as Full Stack Developer at Tech Company"
}

Response:
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {...}
}
```

### 5. Upload Resume (Applicant Only)
```bash
POST /api/users/resume

Headers:
Authorization: Bearer APPLICANT_TOKEN
Content-Type: multipart/form-data

Body (form-data):
resume: [file] (PDF, DOC, or DOCX, max 5MB)

Response:
{
  "success": true,
  "message": "Resume uploaded successfully",
  "data": {
    "resumeUrl": "/uploads/resumes/resume-1234567890.pdf"
  }
}
```

### 6. Get Applicant Details (Recruiter Only)
```bash
GET /api/users/applicant/:id

Headers:
Authorization: Bearer RECRUITER_TOKEN

Response:
{
  "success": true,
  "data": {
    "user": {
      "_id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "applicant"
    },
    "profile": {
      "skills": [...],
      "education": "...",
      "experience": "...",
      "resumeUrl": "..."
    }
  }
}
```

## Report Endpoints

### 1. Get Admin Dashboard Summary (Admin Only)
```bash
GET /api/reports/summary

Headers:
Authorization: Bearer ADMIN_TOKEN

Response:
{
  "success": true,
  "data": {
    "users": {
      "totalUsers": 150,
      "totalRecruiters": 20,
      "totalApplicants": 125,
      "activeUsers": 140
    },
    "jobs": {
      "totalJobs": 45,
      "openJobs": 30,
      "closedJobs": 15
    },
    "applications": {
      "totalApplications": 500,
      "appliedApplications": 200,
      "shortlistedApplications": 150,
      "interviewApplications": 80,
      "selectedApplications": 40,
      "rejectedApplications": 30
    },
    "recentActivities": {
      "recentJobs": [...],
      "recentApplications": [...]
    }
  }
}
```

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation error message"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Not authorized, no token"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Role applicant is not authorized to access this resource"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 500 Server Error
```json
{
  "success": false,
  "message": "Server error message",
  "stack": "..." // Only in development mode
}
```

## Testing with cURL

### Complete Workflow Example

```bash
# 1. Register Recruiter
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Recruiter","email":"jane@company.com","password":"pass123","role":"recruiter"}'

# Save token as RECRUITER_TOKEN

# 2. Create Job
curl -X POST http://localhost:5000/api/jobs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer RECRUITER_TOKEN" \
  -d '{"title":"Backend Developer","description":"Node.js position","location":"Remote","skillsRequired":["Node.js","MongoDB"],"experienceRequired":"2+ years","salaryRange":"$70k-$90k","jobType":"full-time"}'

# Save job ID as JOB_ID

# 3. Register Applicant
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Applicant","email":"john@email.com","password":"pass123","role":"applicant"}'

# Save token as APPLICANT_TOKEN

# 4. Apply to Job
curl -X POST http://localhost:5000/api/applications/JOB_ID \
  -H "Authorization: Bearer APPLICANT_TOKEN"

# Save application ID as APP_ID

# 5. View Applications (as recruiter)
curl -X GET http://localhost:5000/api/applications/job/JOB_ID \
  -H "Authorization: Bearer RECRUITER_TOKEN"

# 6. Update Status (as recruiter)
curl -X PUT http://localhost:5000/api/applications/APP_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer RECRUITER_TOKEN" \
  -d '{"status":"shortlisted","recruiterFeedback":"Excellent candidate"}'
```

## Postman Collection

Import these endpoints into Postman:

1. Create environment variables:
   - `base_url`: http://localhost:5000/api
   - `admin_token`: (set after admin login)
   - `recruiter_token`: (set after recruiter login)
   - `applicant_token`: (set after applicant login)

2. Use `{{base_url}}` in requests
3. Use `{{recruiter_token}}` in Authorization headers

## Rate Limiting (Future Enhancement)

Consider adding rate limiting in production:
- 100 requests per 15 minutes per IP
- 1000 requests per hour per user

## API Versioning (Future Enhancement)

For future versions, use:
- `/api/v1/jobs`
- `/api/v2/jobs`
