import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StatCard from '@/components/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Briefcase, FileText, TrendingUp, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminReports() {
  const navigate = useNavigate();
  const [data, setData] = useState({ 
    users: 0, 
    jobs: 0, 
    apps: 0, 
    openJobs: 0, 
    statusBreakdown: {
      applied: 0,
      shortlisted: 0,
      interview: 0,
      rejected: 0,
      selected: 0
    }
  });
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

        const responseData = await response.json();

        if (!response.ok) {
          if (response.status === 401) {
            toast.error('Session expired. Please login again');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            navigate('/auth');
            return;
          }
          throw new Error(responseData.message || 'Failed to fetch reports');
        }

        const summary = responseData.data;
        setData({
          users: summary.users.totalUsers,
          jobs: summary.jobs.totalJobs,
          apps: summary.applications.totalApplications,
          openJobs: summary.jobs.openJobs,
          statusBreakdown: {
            applied: summary.applications.appliedApplications,
            shortlisted: summary.applications.shortlistedApplications,
            interview: summary.applications.interviewApplications,
            rejected: summary.applications.rejectedApplications,
            selected: summary.applications.selectedApplications,
          }
        });
      } catch (error: any) {
        toast.error(error.message || 'Failed to load reports');
      } finally {
        setLoading(false);
      }
    };
    
    load();
  }, []);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Reports & Analytics</h1>
        <p className="page-description">System-wide recruitment metrics</p>
      </div>
      {loading ? (
        <p className="text-muted-foreground">Loading reports...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard title="Total Users" value={data.users} icon={Users} />
            <StatCard title="Total Jobs" value={data.jobs} icon={Briefcase} />
            <StatCard title="Open Jobs" value={data.openJobs} icon={TrendingUp} />
            <StatCard title="Applications" value={data.apps} icon={FileText} />
          </div>
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><BarChart3 className="h-5 w-5" />Application Status Breakdown</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                {['applied', 'shortlisted', 'interview', 'rejected', 'selected'].map(s => (
                  <div key={s} className="text-center p-4 rounded-lg bg-muted/50">
                    <p className="text-2xl font-bold font-heading">{data.statusBreakdown[s as keyof typeof data.statusBreakdown] || 0}</p>
                    <p className="text-sm text-muted-foreground capitalize">{s}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
