# Backend Setup Guide

## Quick Start (5 Minutes)

### Step 1: Install Dependencies
```bash
cd backend
npm install
```

### Step 2: Configure MongoDB

**Option A: Local MongoDB**
```bash
# Install MongoDB (if not installed)
# Windows: Download from mongodb.com
# Mac: brew install mongodb-community
# Linux: sudo apt-get install mongodb

# Start MongoDB
mongod
```

**Option B: MongoDB Atlas (Cloud - Recommended)**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create cluster
4. Get connection string
5. Update MONGO_URI in .env

### Step 3: Configure Email (Gmail)

1. Go to Google Account Settings
2. Enable 2-Factor Authentication
3. Go to Security → App passwords
4. Generate new app password
5. Copy password to .env file

### Step 4: Update .env File
```env
MONGO_URI=mongodb://localhost:27017/ats_database
# OR for Atlas: mongodb+srv://username:password@cluster.mongodb.net/ats_database

JWT_SECRET=my_super_secret_jwt_key_change_in_production_12345
EMAIL_USER=youremail@gmail.com
EMAIL_PASS=your_16_char_app_password
PORT=5000
NODE_ENV=development
```

### Step 5: Start Server
```bash
npm run dev
```

You should see:
```
MongoDB Connected: localhost
Server running in development mode on port 5000
```

### Step 6: Test API
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "success": true,
  "message": "ATS Backend API is running",
  "timestamp": "2024-03-11T10:30:00.000Z"
}
```

## Create Test Users

### 1. Create Admin User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@ats.com",
    "password": "admin123",
    "role": "admin"
  }'
```

### 2. Create Recruiter User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Recruiter User",
    "email": "recruiter@ats.com",
    "password": "recruiter123",
    "role": "recruiter"
  }'
```

### 3. Create Applicant User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Applicant User",
    "email": "applicant@ats.com",
    "password": "applicant123",
    "role": "applicant"
  }'
```

## Test Complete Workflow

### 1. Login as Recruiter
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "recruiter@ats.com",
    "password": "recruiter123"
  }'
```

Save the token from response.

### 2. Create a Job (use recruiter token)
```bash
curl -X POST http://localhost:5000/api/jobs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_RECRUITER_TOKEN" \
  -d '{
    "title": "Senior Software Engineer",
    "description": "We are looking for an experienced software engineer",
    "skillsRequired": ["JavaScript", "Node.js", "React", "MongoDB"],
    "experienceRequired": "3-5 years",
    "location": "Remote",
    "salaryRange": "$80,000 - $120,000",
    "jobType": "full-time"
  }'
```

Save the job ID from response.

### 3. Login as Applicant
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "applicant@ats.com",
    "password": "applicant123"
  }'
```

Save the applicant token.

### 4. Apply to Job (use applicant token and job ID)
```bash
curl -X POST http://localhost:5000/api/applications/JOB_ID_HERE \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_APPLICANT_TOKEN"
```

### 5. View Applications (as recruiter)
```bash
curl -X GET http://localhost:5000/api/applications/job/JOB_ID_HERE \
  -H "Authorization: Bearer YOUR_RECRUITER_TOKEN"
```

### 6. Update Application Status (as recruiter)
```bash
curl -X PUT http://localhost:5000/api/applications/APPLICATION_ID_HERE/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_RECRUITER_TOKEN" \
  -d '{
    "status": "shortlisted",
    "recruiterFeedback": "Great profile! Moving to next round."
  }'
```

## Frontend Integration

### Update Frontend API Configuration

Create `src/config/api.js`:
```javascript
export const API_BASE_URL = 'http://localhost:5000/api';

export const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : ''
  };
};
```

### Example: Login Integration
```javascript
// src/services/authService.js
import { API_BASE_URL, getAuthHeaders } from '../config/api';

export const login = async (email, password) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  const data = await response.json();
  
  if (data.success) {
    localStorage.setItem('token', data.data.token);
    localStorage.setItem('user', JSON.stringify(data.data));
  }
  
  return data;
};
```

### Example: Fetch Jobs
```javascript
// src/services/jobService.js
import { API_BASE_URL } from '../config/api';

export const getAllJobs = async () => {
  const response = await fetch(`${API_BASE_URL}/jobs`);
  const data = await response.json();
  return data.data;
};
```

### Example: Protected Request
```javascript
// src/services/applicationService.js
import { API_BASE_URL, getAuthHeaders } from '../config/api';

export const applyToJob = async (jobId) => {
  const response = await fetch(`${API_BASE_URL}/applications/${jobId}`, {
    method: 'POST',
    headers: getAuthHeaders()
  });
  
  const data = await response.json();
  return data;
};
```

## Common Issues & Solutions

### Issue: "MongooseServerSelectionError"
**Solution:** 
- Check if MongoDB is running: `mongod`
- Verify MONGO_URI in .env
- For Atlas: Check network access and credentials

### Issue: "Email not sending"
**Solution:**
- Use Gmail App Password (not regular password)
- Enable 2FA on Gmail account
- Check EMAIL_USER and EMAIL_PASS in .env

### Issue: "JWT malformed"
**Solution:**
- Ensure token format: `Bearer <token>`
- Check if token is being sent in Authorization header
- Verify JWT_SECRET is set in .env

### Issue: "Cannot POST /api/jobs"
**Solution:**
- Check if user role is 'recruiter' or 'admin'
- Verify Authorization header is included
- Check request body has required fields

### Issue: "Duplicate application"
**Solution:**
- This is expected behavior
- Users can only apply once per job
- Check if application already exists

## Environment Variables Explained

```env
# Database connection string
MONGO_URI=mongodb://localhost:27017/ats_database

# Secret key for JWT token generation (use strong random string)
JWT_SECRET=your_super_secret_key_min_32_characters_long

# Gmail credentials for sending emails
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_character_app_password

# Server port
PORT=5000

# Environment mode (development/production)
NODE_ENV=development
```

## Next Steps

1. ✅ Backend is running
2. ✅ Test users created
3. ✅ Test workflow completed
4. 🔄 Integrate with frontend
5. 🔄 Test complete user flows
6. 🔄 Deploy to production

## Support

For issues or questions:
1. Check this guide
2. Review README.md
3. Check server logs
4. Verify environment variables
5. Test with cURL/Postman first

## Production Checklist

Before deploying to production:

- [ ] Change JWT_SECRET to strong random string
- [ ] Use MongoDB Atlas (not local MongoDB)
- [ ] Set NODE_ENV=production
- [ ] Configure proper CORS origins
- [ ] Enable HTTPS
- [ ] Set up proper logging
- [ ] Implement rate limiting
- [ ] Add monitoring
- [ ] Set up backups
- [ ] Review security settings
