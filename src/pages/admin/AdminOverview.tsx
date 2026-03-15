import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StatCard from '@/components/StatCard';
import { Users, Briefcase, FileText, UserCheck } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminOverview() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ users: 0, recruiters: 0, applicants: 0, jobs: 0, applications: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const token = localStorage.getItem('token');
      
      if (!token) {
        toast.error('Please login to continue');
        navigate('/auth');
        return;
      }
      
      try {
        const response = await fetch('http://localhost:5000/api/reports/summary', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          if (response.status === 401) {
            toast.error('Session expired. Please login again');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            navigate('/auth');
            return;
          }
          throw new Error(data.message || 'Failed to fetch summary');
        }

        const summary = data.data;
        setStats({
          users: summary.users.totalUsers,
          recruiters: summary.users.totalRecruiters,
          applicants: summary.users.totalApplicants,
          jobs: summary.jobs.totalJobs,
          applications: summary.applications.totalApplications,
        });
      } catch (error: any) {
        toast.error(error.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    
    load();
  }, []);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-description">System overview and analytics</p>
      </div>
      {loading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard title="Total Users" value={stats.users} icon={Users} />
          <StatCard title="Recruiters" value={stats.recruiters} icon={UserCheck} />
          <StatCard title="Applicants" value={stats.applicants} icon={Users} />
          <StatCard title="Total Jobs" value={stats.jobs} icon={Briefcase} />
          <StatCard title="Total Applications" value={stats.applications} icon={FileText} />
        </div>
      )}
    </div>
  );
}
