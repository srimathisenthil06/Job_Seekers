# JobSeekers - Full Stack Job Portal

A complete job portal application with MongoDB backend integration, featuring role-based access for Admins, Recruiters, and Applicants.

## 🎉 Status: Fully Integrated

✅ All features connected to MongoDB backend  
✅ Zero mock data  
✅ Production-ready  
✅ Fully documented  

---

## 🚀 Quick Start

```bash
# 1. Start MongoDB
mongod

# 2. Start Backend (Terminal 1)
cd backend
npm install
npm start

# 3. Start Frontend (Terminal 2)
npm install
npm run dev
```

Visit: http://localhost:5173

**📖 Detailed Guide:** [QUICK_START.md](QUICK_START.md)

---

## 📚 Documentation

### Start Here
- **[QUICK_START.md](QUICK_START.md)** - Get running in 5 minutes
- **[DOCUMENTATION_INDEX.md](DOCUMENTATION_INDEX.md)** - Find any document
- **[INTEGRATION_COMPLETE.md](INTEGRATION_COMPLETE.md)** - What's been done

### Complete Guides
- **[FINAL_INTEGRATION_SUMMARY.md](FINAL_INTEGRATION_SUMMARY.md)** - Complete integration guide
- **[COMPLETE_BACKEND_INTEGRATION.md](COMPLETE_BACKEND_INTEGRATION.md)** - API documentation
- **[AUTH_FIX_SUMMARY.md](AUTH_FIX_SUMMARY.md)** - Authentication guide

### Backend Docs
- **[backend/README.md](backend/README.md)** - Backend overview
- **[backend/SETUP_GUIDE.md](backend/SETUP_GUIDE.md)** - Setup instructions
- **[backend/API_TESTING.md](backend/API_TESTING.md)** - API testing guide

---

## 🎯 Features

### For Recruiters
- ✅ Post and manage job listings
- ✅ Review applications
- ✅ Update application status
- ✅ Provide feedback to applicants
- ✅ Dashboard with statistics

### For Applicants
- ✅ Browse available jobs
- ✅ Apply to jobs
- ✅ Track application status
- ✅ Manage profile
- ✅ Upload resume
- ✅ Dashboard with statistics

### For Admins
- ✅ View all users
- ✅ Manage user accounts
- ✅ Monitor all jobs
- ✅ System-wide analytics
- ✅ Detailed reports

---

## 🛠️ Tech Stack

### Frontend
- React 18
- TypeScript
- Tailwind CSS
- Shadcn/ui Components
- React Router
- Sonner (Toast notifications)

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Bcrypt
- Multer (File uploads)

---

## 📊 API Endpoints

### Authentication
```
POST   /api/auth/register    - Register user
POST   /api/auth/login       - Login user
GET    /api/auth/me          - Get current user
```

### Jobs
```
POST   /api/jobs             - Create job
GET    /api/jobs             - Get all jobs
GET    /api/jobs/my/jobs     - Get recruiter's jobs
PUT    /api/jobs/:id         - Update job
DELETE /api/jobs/:id         - Delete job
```

### Applications
```
POST   /api/applications/:jobId        - Apply to job
GET    /api/applications/my            - Get user's applications
GET    /api/applications/job/:jobId    - Get job applications
PUT    /api/applications/:id/status    - Update application status
```

**Full API Reference:** [COMPLETE_BACKEND_INTEGRATION.md](COMPLETE_BACKEND_INTEGRATION.md)

---

## 🔐 Authentication

The application uses JWT (JSON Web Tokens) for authentication:

1. User registers/logs in
2. Backend returns JWT token
3. Token stored in localStorage
4. Token sent with each API request
5. Backend validates token

**Troubleshooting:** [AUTH_FIX_SUMMARY.md](AUTH_FIX_SUMMARY.md)

---

## 🗄️ Database Schema

### Collections
- **users** - User accounts (admin, recruiter, applicant)
- **jobs** - Job postings
- **applications** - Job applications
- **applicantprofiles** - Applicant profile data

**Schema Details:** [backend/ARCHITECTURE.md](backend/ARCHITECTURE.md)

---

## 🧪 Testing

### Manual Testing
```bash
# Follow the testing guide
See: FINAL_INTEGRATION_SUMMARY.md (Testing section)
```

### API Testing
```bash
# Test with curl or Postman
See: backend/API_TESTING.md
```

---

## 🚀 Deployment

### Backend
1. Set up MongoDB Atlas
2. Configure environment variables
3. Deploy to Heroku/AWS/DigitalOcean
4. Set up SSL/TLS

### Frontend
1. Update API URL
2. Build: `npm run build`
3. Deploy to Vercel/Netlify/AWS S3

**Deployment Guide:** [backend/DEPLOYMENT.md](backend/DEPLOYMENT.md)

---

## 📁 Project Structure

```
jobseekers/
├── backend/                 # Backend API
│   ├── config/             # Database config
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Auth & error middleware
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── services/           # Email service
│   ├── uploads/            # File uploads
│   └── utils/              # Utilities
├── src/                    # Frontend
│   ├── components/         # React components
│   ├── hooks/              # Custom hooks
│   ├── pages/              # Page components
│   │   ├── admin/         # Admin pages
│   │   ├── applicant/     # Applicant pages
│   │   └── recruiter/     # Recruiter pages
│   └── lib/               # Utilities
└── docs/                   # Documentation
```

---

## 🔧 Environment Variables

### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/jobseekers
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=30d
NODE_ENV=development
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🐛 Troubleshooting

### Backend won't start
- Check MongoDB is running: `mongosh`
- Check port 5000 is available
- Verify .env file exists

### Frontend won't start
- Check port 5173 is available
- Clear node_modules: `rm -rf node_modules && npm install`

### Can't login
- Check backend console for errors
- Verify MongoDB connection
- Clear localStorage in browser

**More Help:** [QUICK_START.md](QUICK_START.md) (Troubleshooting section)

---

## 📈 Performance

- Fast MongoDB queries with proper indexing
- Efficient JWT validation
- Optimized React rendering
- Lazy loading ready
- Production build optimized

---

## 🔒 Security

- ✅ JWT authentication
- ✅ Password hashing (bcrypt)
- ✅ Role-based access control
- ✅ Input validation
- ✅ File type validation
- ✅ CORS configuration
- ✅ XSS prevention

**Production Security:** [backend/DEPLOYMENT.md](backend/DEPLOYMENT.md)

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Test thoroughly
5. Submit pull request

---

## 📝 License

This project is for educational purposes.

---

## 👥 Roles & Permissions

### Admin
- View all users, jobs, applications
- Manage user accounts
- Access system reports
- Full system access

### Recruiter
- Post and manage jobs
- Review applications
- Update application status
- Provide feedback

### Applicant
- Browse jobs
- Apply to jobs
- Track applications
- Manage profile
- Upload resume

---

## 🎓 Learning Resources

- [React Documentation](https://react.dev)
- [MongoDB Documentation](https://docs.mongodb.com)
- [Express.js Guide](https://expressjs.com)
- [JWT Introduction](https://jwt.io/introduction)

---

## 📞 Support

### Documentation
- [DOCUMENTATION_INDEX.md](DOCUMENTATION_INDEX.md) - Find any document
- [QUICK_START.md](QUICK_START.md) - Setup guide
- [FINAL_INTEGRATION_SUMMARY.md](FINAL_INTEGRATION_SUMMARY.md) - Complete guide

### Issues
- Check documentation first
- Review backend logs
- Check browser console
- Verify environment variables

---

## ✅ Checklist

### Setup
- [ ] MongoDB installed and running
- [ ] Backend dependencies installed
- [ ] Frontend dependencies installed
- [ ] Environment variables configured
- [ ] Backend running on port 5000
- [ ] Frontend running on port 5173

### Testing
- [ ] Can register new user
- [ ] Can login
- [ ] Can post job (recruiter)
- [ ] Can apply to job (applicant)
- [ ] Can view applications (recruiter)
- [ ] Can update status (recruiter)
- [ ] Data persists after restart

---

## 🎉 Success!

If you've completed the setup and testing checklist, you're ready to go!

**Next Steps:**
1. Explore the application
2. Test all features
3. Review documentation
4. Deploy to production

---

## 📊 Statistics

- **Total Files:** 100+
- **Lines of Code:** 10,000+
- **API Endpoints:** 20+
- **Pages:** 12
- **Components:** 50+
- **Documentation Files:** 10+

---

## 🌟 Highlights

- ✅ Complete MERN stack application
- ✅ Role-based authentication
- ✅ Real-time updates
- ✅ File upload support
- ✅ Responsive design
- ✅ Production-ready
- ✅ Well-documented
- ✅ Type-safe (TypeScript)

---

**Built with ❤️ using React, Node.js, and MongoDB**

*For detailed information, see [DOCUMENTATION_INDEX.md](DOCUMENTATION_INDEX.md)*
