# Backend Integration - Job Management

## Summary
Successfully integrated the frontend job management features with the MongoDB backend API, replacing Supabase authentication with backend JWT authentication and updating all API calls to use localStorage tokens.

## Authentication Changes

### Updated useAuth Hook (`src/hooks/useAuth.tsx`)
- Removed Supabase authentication dependency
- Implemented backend JWT authentication using `http://localhost:5000/api/auth`
- Token storage in localStorage with key `token`
- User data storage in localStorage with key `user`
- Auto-restore session on page reload from localStorage
- Sign up endpoint: `POST /api/auth/register`
- Sign in endpoint: `POST /api/auth/login`
- Token format: `Bearer <jwt_token>`

### Token Management
All API requests now:
1. Retrieve token from `localStorage.getItem('token')`
2. Include Authorization header: `Authorization: Bearer ${token}`
3. Handle 401 errors by clearing localStorage and redirecting to `/auth`
4. Check for token existence before making requests

## Changes Made

### 1. Post Job Feature (`src/pages/recruiter/PostJob.tsx`)
- Retrieves JWT token from localStorage before API call
- Redirects to `/auth` if token is missing
- Handles 401 errors (expired/invalid token) by clearing storage and redirecting
- Sends POST request to `http://localhost:5000/api/jobs` with proper Authorization header
- Updated field names to match backend schema:
  - `skills_required` → `skillsRequired` (array)
  - `experience_required` → `experienceRequired`
  - `salary_range` → `salaryRange`
  - `job_type` → `jobType`
- Updated job type options to match backend enum: `full-time`, `part-time`, `contract`, `internship`
- Added proper error handling with try-catch blocks

### 2. My Jobs Page (`src/pages/recruiter/MyJobs.tsx`)
- Retrieves JWT token from localStorage for all API calls
- GET request to `http://localhost:5000/api/jobs/my/jobs` with Authorization header
- PUT request to `http://localhost:5000/api/jobs/:id` for status updates
- DELETE request to `http://localhost:5000/api/jobs/:id` for job deletion
- Added TypeScript interface for Job type
- Updated field references to match backend response:
  - `id` → `_id` (MongoDB ID)
  - `job_type` → `jobType`
  - `created_at` → `createdAt`
- Added loading state for better UX
- Handles 401 errors with token cleanup and redirect

### 3. Browse Jobs Page (`src/pages/applicant/BrowseJobs.tsx`)
- Public job listing doesn't require authentication
- Application submission retrieves token from localStorage
- POST request to `http://localhost:5000/api/applications/:jobId` with Authorization header
- GET request to `http://localhost:5000/api/applications/my` for user's applications
- Added TypeScript interface for Job type
- Updated field references to match backend response
- Added loading state
- Handles 401 errors with token cleanup

## API Endpoints Used

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user (returns JWT token)
- `GET /api/auth/me` - Get current user (requires auth)

### Job Endpoints
- `POST /api/jobs` - Create new job (Recruiter only)
- `GET /api/jobs` - Get all jobs (Public, with query filters)
- `GET /api/jobs/my/jobs` - Get recruiter's jobs (Recruiter only)
- `GET /api/jobs/:id` - Get single job (Public)
- `PUT /api/jobs/:id` - Update job (Recruiter only)
- `DELETE /api/jobs/:id` - Delete job (Recruiter only)

### Application Endpoints
- `POST /api/applications/:jobId` - Apply to job (Applicant only)
- `GET /api/applications/my` - Get applicant's applications (Applicant only)

## Authentication Flow
1. User registers/logs in via `/auth` page
2. Backend returns JWT token in response
3. Frontend stores token in `localStorage.setItem('token', token)`
4. Frontend stores user data in `localStorage.setItem('user', JSON.stringify(userData))`
5. All protected API requests include: `Authorization: Bearer ${token}`
6. On 401 error: Clear localStorage and redirect to `/auth`
7. On page reload: Restore session from localStorage

## Token Storage
```javascript
// Store token and user
localStorage.setItem('token', jwtToken);
localStorage.setItem('user', JSON.stringify(userData));

// Retrieve token
const token = localStorage.getItem('token');

// Clear on logout or 401
localStorage.removeItem('token');
localStorage.removeItem('user');
```

## Error Handling
All API calls now include:
- Token validation before request
- 401 error handling (session expired)
- User-friendly error messages via toast notifications
- Automatic redirect to login on authentication failure

## Data Flow
1. **Post Job**: Form data → POST /api/jobs → MongoDB → Success → Navigate to My Jobs
2. **My Jobs**: Load → GET /api/jobs/my/jobs → Display jobs from MongoDB
3. **Browse Jobs**: Load → GET /api/jobs?status=open → Display open jobs
4. **Apply**: Click Apply → POST /api/applications/:jobId → MongoDB → Update UI

## Testing Checklist
- [ ] Start backend server: `cd backend && npm start`
- [ ] Start frontend: `npm run dev`
- [ ] Register new recruiter account
- [ ] Verify token is stored in localStorage (check DevTools > Application > Local Storage)
- [ ] Post a new job with all fields
- [ ] Verify job appears in My Jobs page
- [ ] Toggle job status (open/closed)
- [ ] Delete a job
- [ ] Logout and verify token is cleared from localStorage
- [ ] Login again and verify token is restored
- [ ] Register new applicant account
- [ ] Browse jobs and verify posted job appears
- [ ] Apply to a job
- [ ] Verify application is saved in MongoDB
- [ ] Test token expiration by manually clearing token from localStorage

## Notes
- All Supabase dependencies have been removed from authentication
- Jobs are now persisted in MongoDB database
- JWT authentication is properly implemented with localStorage
- Error handling includes user-friendly toast notifications
- Backend must be running on `http://localhost:5000` for API calls to work
- Token is automatically included in all protected API requests
- Session persists across page reloads via localStorage
- Token format: `Bearer <jwt_token>` in Authorization header
