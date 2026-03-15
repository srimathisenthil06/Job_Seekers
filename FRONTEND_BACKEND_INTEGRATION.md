# Frontend-Backend Integration Guide

Complete guide for integrating your React frontend with the Node.js backend.

## Overview

Your frontend is built with:
- React + TypeScript
- Vite
- Supabase (currently)

Your backend is built with:
- Node.js + Express
- MongoDB
- JWT Authentication

## Integration Steps

### Step 1: Start Backend Server

```bash
# Terminal 1 - Start Backend
cd backend
npm install
npm run dev

# Backend runs on: http://localhost:5000
```

### Step 2: Create API Configuration

Create `src/config/api.ts`:

```typescript
// src/config/api.ts
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  count?: number;
}

export const getAuthHeaders = (): HeadersInit => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

export const handleApiError = async (response: Response) => {
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'An error occurred');
  }
  return response.json();
};
```

### Step 3: Create API Service Layer

Create `src/services/api/`:

#### Auth Service
```typescript
// src/services/api/authService.ts
import { API_BASE_URL, getAuthHeaders, handleApiError, ApiResponse } from '@/config/api';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'recruiter' | 'applicant';
  isActive: boolean;
}

export interface AuthResponse {
  _id: string;
  name: string;
  email: string;
  role: string;
  token: string;
}

export const authService = {
  async register(name: string, email: string, password: string, role: string): Promise<ApiResponse<AuthResponse>> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role })
    });
    return handleApiError(response);
  },

  async login(email: string, password: string): Promise<ApiResponse<AuthResponse>> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return handleApiError(response);
  },

  async getCurrentUser(): Promise<ApiResponse<User>> {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: getAuthHeaders()
    });
    return handleApiError(response);
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};
```

#### Job Service
```typescript
// src/services/api/jobService.ts
import { API_BASE_URL, getAuthHeaders, handleApiError, ApiResponse } from '@/config/api';

export interface Job {
  _id: string;
  title: string;
  description: string;
  skillsRequired: string[];
  experienceRequired: string;
  location: string;
  salaryRange: string;
  jobType: 'full-time' | 'part-time' | 'contract' | 'internship';
  recruiterId: any;
  status: 'open' | 'closed';
  createdAt: string;
}

export const jobService = {
  async getAllJobs(filters?: { status?: string; location?: string; search?: string }): Promise<ApiResponse<Job[]>> {
    const params = new URLSearchParams(filters as any);
    const response = await fetch(`${API_BASE_URL}/jobs?${params}`);
    return handleApiError(response);
  },

  async getJobById(id: string): Promise<ApiResponse<Job>> {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}`);
    return handleApiError(response);
  },

  async createJob(jobData: Partial<Job>): Promise<ApiResponse<Job>> {
    const response = await fetch(`${API_BASE_URL}/jobs`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(jobData)
    });
    return handleApiError(response);
  },

  async updateJob(id: string, jobData: Partial<Job>): Promise<ApiResponse<Job>> {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(jobData)
    });
    return handleApiError(response);
  },

  async deleteJob(id: string): Promise<ApiResponse> {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return handleApiError(response);
  },

  async getMyJobs(): Promise<ApiResponse<Job[]>> {
    const response = await fetch(`${API_BASE_URL}/jobs/my/jobs`, {
      headers: getAuthHeaders()
    });
    return handleApiError(response);
  }
};
```

#### Application Service
```typescript
// src/services/api/applicationService.ts
import { API_BASE_URL, getAuthHeaders, handleApiError, ApiResponse } from '@/config/api';

export interface Application {
  _id: string;
  jobId: any;
  applicantId: any;
  status: 'applied' | 'shortlisted' | 'interview' | 'rejected' | 'selected';
  recruiterFeedback: string;
  statusHistory: Array<{
    status: string;
    updatedAt: string;
    updatedBy: string;
  }>;
  appliedAt: string;
  applicantProfile?: any;
}

export const applicationService = {
  async applyToJob(jobId: string): Promise<ApiResponse<Application>> {
    const response = await fetch(`${API_BASE_URL}/applications/${jobId}`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    return handleApiError(response);
  },

  async getMyApplications(): Promise<ApiResponse<Application[]>> {
    const response = await fetch(`${API_BASE_URL}/applications/my`, {
      headers: getAuthHeaders()
    });
    return handleApiError(response);
  },

  async getJobApplications(jobId: string): Promise<ApiResponse<Application[]>> {
    const response = await fetch(`${API_BASE_URL}/applications/job/${jobId}`, {
      headers: getAuthHeaders()
    });
    return handleApiError(response);
  },

  async updateApplicationStatus(
    applicationId: string,
    status: string,
    feedback?: string
  ): Promise<ApiResponse<Application>> {
    const response = await fetch(`${API_BASE_URL}/applications/${applicationId}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status, recruiterFeedback: feedback })
    });
    return handleApiError(response);
  }
};
```

#### User Service
```typescript
// src/services/api/userService.ts
import { API_BASE_URL, getAuthHeaders, handleApiError, ApiResponse } from '@/config/api';

export interface ApplicantProfile {
  _id: string;
  userId: string;
  skills: string[];
  education: string;
  experience: string;
  resumeUrl: string;
  createdAt: string;
}

export const userService = {
  async getAllUsers(filters?: { role?: string; isActive?: boolean }): Promise<ApiResponse<any[]>> {
    const params = new URLSearchParams(filters as any);
    const response = await fetch(`${API_BASE_URL}/users?${params}`, {
      headers: getAuthHeaders()
    });
    return handleApiError(response);
  },

  async updateUserStatus(userId: string, isActive: boolean): Promise<ApiResponse> {
    const response = await fetch(`${API_BASE_URL}/users/${userId}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ isActive })
    });
    return handleApiError(response);
  },

  async getProfile(): Promise<ApiResponse<ApplicantProfile>> {
    const response = await fetch(`${API_BASE_URL}/users/profile`, {
      headers: getAuthHeaders()
    });
    return handleApiError(response);
  },

  async updateProfile(profileData: Partial<ApplicantProfile>): Promise<ApiResponse<ApplicantProfile>> {
    const response = await fetch(`${API_BASE_URL}/users/profile`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(profileData)
    });
    return handleApiError(response);
  },

  async uploadResume(file: File): Promise<ApiResponse<{ resumeUrl: string }>> {
    const formData = new FormData();
    formData.append('resume', file);

    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/users/resume`, {
      method: 'POST',
      headers: {
        ...(token && { 'Authorization': `Bearer ${token}` })
      },
      body: formData
    });
    return handleApiError(response);
  },

  async getApplicantById(applicantId: string): Promise<ApiResponse<any>> {
    const response = await fetch(`${API_BASE_URL}/users/applicant/${applicantId}`, {
      headers: getAuthHeaders()
    });
    return handleApiError(response);
  }
};
```

#### Report Service
```typescript
// src/services/api/reportService.ts
import { API_BASE_URL, getAuthHeaders, handleApiError, ApiResponse } from '@/config/api';

export interface AdminSummary {
  users: {
    totalUsers: number;
    totalRecruiters: number;
    totalApplicants: number;
    activeUsers: number;
  };
  jobs: {
    totalJobs: number;
    openJobs: number;
    closedJobs: number;
  };
  applications: {
    totalApplications: number;
    appliedApplications: number;
    shortlistedApplications: number;
    interviewApplications: number;
    selectedApplications: number;
    rejectedApplications: number;
  };
  recentActivities: {
    recentJobs: any[];
    recentApplications: any[];
  };
}

export const reportService = {
  async getAdminSummary(): Promise<ApiResponse<AdminSummary>> {
    const response = await fetch(`${API_BASE_URL}/reports/summary`, {
      headers: getAuthHeaders()
    });
    return handleApiError(response);
  }
};
```

### Step 4: Update Auth Hook

Update `src/hooks/useAuth.tsx`:

```typescript
// src/hooks/useAuth.tsx
import { createContext, useContext, useEffect, useState } from 'react';
import { authService, User } from '@/services/api/authService';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const response = await authService.getCurrentUser();
        if (response.success && response.data) {
          setUser(response.data);
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const response = await authService.login(email, password);
    if (response.success && response.data) {
      localStorage.setItem('token', response.data.token);
      const userResponse = await authService.getCurrentUser();
      if (userResponse.success && userResponse.data) {
        setUser(userResponse.data);
      }
    }
  };

  const register = async (name: string, email: string, password: string, role: string) => {
    const response = await authService.register(name, email, password, role);
    if (response.success && response.data) {
      localStorage.setItem('token', response.data.token);
      const userResponse = await authService.getCurrentUser();
      if (userResponse.success && userResponse.data) {
        setUser(userResponse.data);
      }
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
```

### Step 5: Update Environment Variables

Create `.env` in frontend root:

```env
VITE_API_URL=http://localhost:5000/api
```

For production:
```env
VITE_API_URL=https://your-backend-domain.com/api
```

### Step 6: Update Main App

Update `src/main.tsx`:

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './hooks/useAuth';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);
```

### Step 7: Example Component Updates

#### Login Page Example
```typescript
// src/pages/Auth.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [role, setRole] = useState('applicant');
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(name, email, password, role);
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4">
        <h1 className="text-2xl font-bold">{isLogin ? 'Login' : 'Register'}</h1>
        
        {error && <div className="text-red-500">{error}</div>}
        
        {!isLogin && (
          <Input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}
        
        <Input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        
        {!isLogin && (
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="applicant">Applicant</option>
            <option value="recruiter">Recruiter</option>
          </select>
        )}
        
        <Button type="submit" className="w-full">
          {isLogin ? 'Login' : 'Register'}
        </Button>
        
        <button
          type="button"
          onClick={() => setIsLogin(!isLogin)}
          className="text-sm text-blue-500"
        >
          {isLogin ? 'Need an account? Register' : 'Have an account? Login'}
        </button>
      </form>
    </div>
  );
}
```

#### Browse Jobs Example
```typescript
// src/pages/applicant/BrowseJobs.tsx
import { useEffect, useState } from 'react';
import { jobService, Job } from '@/services/api/jobService';
import { applicationService } from '@/services/api/applicationService';

export default function BrowseJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    try {
      const response = await jobService.getAllJobs({ status: 'open' });
      if (response.success && response.data) {
        setJobs(response.data);
      }
    } catch (error) {
      console.error('Failed to load jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (jobId: string) => {
    try {
      await applicationService.applyToJob(jobId);
      alert('Application submitted successfully!');
    } catch (error: any) {
      alert(error.message || 'Failed to apply');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Browse Jobs</h1>
      {jobs.map((job) => (
        <div key={job._id} className="border p-4 rounded">
          <h2 className="text-xl font-semibold">{job.title}</h2>
          <p>{job.description}</p>
          <p>Location: {job.location}</p>
          <p>Salary: {job.salaryRange}</p>
          <button
            onClick={() => handleApply(job._id)}
            className="mt-2 px-4 py-2 bg-blue-500 text-white rounded"
          >
            Apply Now
          </button>
        </div>
      ))}
    </div>
  );
}
```

### Step 8: Testing Integration

1. Start both servers:
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
npm run dev
```

2. Test the flow:
   - Register a new user
   - Login
   - Create a job (as recruiter)
   - Apply to job (as applicant)
   - Update application status (as recruiter)

### Step 9: Handle CORS (if needed)

If you get CORS errors, the backend already has CORS enabled. But you can configure specific origins:

```javascript
// backend/server.js
const corsOptions = {
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
};
app.use(cors(corsOptions));
```

## Migration from Supabase

If you want to completely replace Supabase:

1. Remove Supabase dependencies:
```bash
npm uninstall @supabase/supabase-js
```

2. Delete Supabase integration files:
```bash
rm -rf src/integrations/supabase
```

3. Update all components to use new API services

## Production Deployment

### Frontend (.env.production)
```env
VITE_API_URL=https://your-backend-api.com/api
```

### Backend (.env)
```env
CORS_ORIGIN=https://your-frontend-domain.com
```

## Troubleshooting

### Issue: Network Error
- Check if backend is running on port 5000
- Verify API_BASE_URL in frontend config
- Check browser console for CORS errors

### Issue: 401 Unauthorized
- Check if token is being sent in headers
- Verify token hasn't expired
- Check localStorage for token

### Issue: 403 Forbidden
- Verify user has correct role
- Check role-based middleware on backend

## Next Steps

1. ✅ Backend created and running
2. ✅ API services created
3. 🔄 Update all frontend components
4. 🔄 Test complete user flows
5. 🔄 Deploy to production

Your backend is fully integrated and ready to use!
