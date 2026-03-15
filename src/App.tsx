import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";
import DashboardLayout from "@/components/layout/DashboardLayout";

import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import PublicJobs from "./pages/PublicJobs";
import NotFound from "./pages/NotFound";

// Applicant pages
import ApplicantOverview from "./pages/applicant/ApplicantOverview";
import ApplicantProfile from "./pages/applicant/ApplicantProfile";
import BrowseJobs from "./pages/applicant/BrowseJobs";
import MyApplications from "./pages/applicant/MyApplications";

// Recruiter pages
import RecruiterOverview from "./pages/recruiter/RecruiterOverview";
import PostJob from "./pages/recruiter/PostJob";
import MyJobs from "./pages/recruiter/MyJobs";
import RecruiterApplicants from "./pages/recruiter/RecruiterApplicants";

// Admin pages
import AdminOverview from "./pages/admin/AdminOverview";
import ManageUsers from "./pages/admin/ManageUsers";
import AdminJobs from "./pages/admin/AdminJobs";
import AdminReports from "./pages/admin/AdminReports";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/jobs" element={<PublicJobs />} />

            {/* Applicant routes */}
            <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['applicant']}><DashboardLayout><ApplicantOverview /></DashboardLayout></ProtectedRoute>} />
            <Route path="/dashboard/profile" element={<ProtectedRoute allowedRoles={['applicant']}><DashboardLayout><ApplicantProfile /></DashboardLayout></ProtectedRoute>} />
            <Route path="/dashboard/jobs" element={<ProtectedRoute allowedRoles={['applicant']}><DashboardLayout><BrowseJobs /></DashboardLayout></ProtectedRoute>} />
            <Route path="/dashboard/applications" element={<ProtectedRoute allowedRoles={['applicant']}><DashboardLayout><MyApplications /></DashboardLayout></ProtectedRoute>} />

            {/* Recruiter routes */}
            <Route path="/recruiter" element={<ProtectedRoute allowedRoles={['recruiter']}><DashboardLayout><RecruiterOverview /></DashboardLayout></ProtectedRoute>} />
            <Route path="/recruiter/post-job" element={<ProtectedRoute allowedRoles={['recruiter']}><DashboardLayout><PostJob /></DashboardLayout></ProtectedRoute>} />
            <Route path="/recruiter/jobs" element={<ProtectedRoute allowedRoles={['recruiter']}><DashboardLayout><MyJobs /></DashboardLayout></ProtectedRoute>} />
            <Route path="/recruiter/applicants" element={<ProtectedRoute allowedRoles={['recruiter']}><DashboardLayout><RecruiterApplicants /></DashboardLayout></ProtectedRoute>} />

            {/* Admin routes */}
            <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><AdminOverview /></DashboardLayout></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><ManageUsers /></DashboardLayout></ProtectedRoute>} />
            <Route path="/admin/jobs" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><AdminJobs /></DashboardLayout></ProtectedRoute>} />
            <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><AdminReports /></DashboardLayout></ProtectedRoute>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
