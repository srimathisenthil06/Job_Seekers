# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Start MongoDB
```bash
# Make sure MongoDB is running
mongod
```

### Step 2: Start Backend
```bash
cd backend
npm install
npm start
```
✅ Backend running on http://localhost:5000

### Step 3: Start Frontend
```bash
# In a new terminal, from project root
npm install
npm run dev
```
✅ Frontend running on http://localhost:5173

### Step 4: Create Test Accounts

#### Register Recruiter
1. Go to http://localhost:5173/auth
2. Click "Sign Up"
3. Fill in:
   - Name: Test Recruiter
   - Email: recruiter@test.com
   - Password: test123
   - Role: Recruiter
4. Click "Create Account"

#### Register Applicant
1. Logout (if logged in)
2. Go to http://localhost:5173/auth
3. Click "Sign Up"
4. Fill in:
   - Name: Test Applicant
   - Email: applicant@test.com
   - Password: test123
   - Role: Job Seeker
5. Click "Create Account"

### Step 5: Test the Flow

#### As Recruiter
1. Login as recruiter@test.com
2. Navigate to "Post Job"
3. Create a test job:
   - Title: Senior React Developer
   - Description: Looking for experienced React developer
   - Location: Remote
   - Salary: $100k-$150k
   - Experience: 3-5 years
   - Skills: React, TypeScript, Node.js
   - Type: Full-time
4. Click "Post Job"
5. Verify job appears in "My Jobs"

#### As Applicant
1. Logout and login as applicant@test.com
2. Navigate to "Browse Jobs"
3. Find the job you just posted
4. Click "Apply Now"
5. Verify button changes to "Applied"
6. Navigate to "My Applications"
7. Verify application appears

#### Back to Recruiter
1. Logout and login as recruiter@test.com
2. Navigate to "Applicants"
3. Verify application appears
4. Change status to "Shortlisted"
5. Add feedback: "Great profile!"
6. Click "Save"

#### Back to Applicant
1. Logout and login as applicant@test.com
2. Navigate to "My Applications"
3. Verify status changed to "Shortlisted"
4. Verify feedback appears

### Step 6: Verify Data Persistence

1. Stop backend server (Ctrl+C)
2. Restart backend: `npm start`
3. Refresh frontend
4. Verify all data still exists:
   - Jobs still in My Jobs
   - Applications still in My Applications
   - Profile data intact

---

## ✅ Success Checklist

- [ ] MongoDB running
- [ ] Backend running on port 5000
- [ ] Frontend running on port 5173
- [ ] Can register recruiter
- [ ] Can register applicant
- [ ] Can post job
- [ ] Can apply to job
- [ ] Can view applications
- [ ] Can update application status
- [ ] Data persists after restart

---

## 🔧 Troubleshooting

### Backend won't start
```bash
# Check if MongoDB is running
mongosh

# Check if port 5000 is available
lsof -i :5000  # Mac/Linux
netstat -ano | findstr :5000  # Windows
```

### Frontend won't start
```bash
# Check if port 5173 is available
lsof -i :5173  # Mac/Linux
netstat -ano | findstr :5173  # Windows

# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Can't login
- Check backend console for errors
- Verify MongoDB is running
- Check browser console for errors
- Clear localStorage and try again

### Jobs not appearing
- Check backend console for errors
- Verify token in localStorage (DevTools > Application)
- Check Network tab for API responses
- Verify MongoDB has data: `mongosh` → `use jobseekers` → `db.jobs.find()`

---

## 📊 Quick API Test

Test backend directly:

```bash
# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "test123",
    "role": "recruiter"
  }'

# Login (save the token from response)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test123"
  }'

# Get jobs (replace YOUR_TOKEN with actual token)
curl http://localhost:5000/api/jobs \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🎯 Next Steps

1. ✅ Complete the quick start above
2. 📖 Read `FINAL_INTEGRATION_SUMMARY.md` for complete documentation
3. 🧪 Run through full testing guide
4. 🚀 Deploy to production

---

## 💡 Tips

- Use Chrome DevTools to inspect localStorage and network requests
- Check backend console for detailed error messages
- Use MongoDB Compass to visualize database
- Keep both terminals open to see logs from frontend and backend

---

## 🆘 Need Help?

Check these files:
- `FINAL_INTEGRATION_SUMMARY.md` - Complete integration guide
- `COMPLETE_BACKEND_INTEGRATION.md` - Detailed API documentation
- `AUTH_FIX_SUMMARY.md` - Authentication troubleshooting
- `backend/README.md` - Backend setup guide

---

**You're all set! Happy coding! 🎉**
