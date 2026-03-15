import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import StatCard from '@/components/StatCard';
import { Briefcase, Users, FileText, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

interface Application {
  _id: string;
  jobId: {
    _id: string;
    title: string;
  };
  applicantId: {
    _id: string;
    name: string;
  };
  status: string;
  appliedAt: string;
}

export default function RecruiterOverview() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ jobs: 0, openJobs: 0, totalApps: 0, interviews: 0 });
  const [recentApps, setRecentApps] = useState<Application[]>([]);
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
        // Fetch recruiter's jobs
        const jobsResponse = await fetch('http://localhost:5000/api/jobs/my/jobs', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        const jobsData = await jobsResponse.json();

        if (!jobsResponse.ok) {
          if (jobsResponse.status === 401) {
            toast.error('Session expired. Please login again');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            navigate('/auth');
            return;
          }
          throw new Error(jobsData.message || 'Failed to fetch jobs');
        }

        const jobs = jobsData.data || [];
        const openJobs = jobs.filter((j: any) => j.status === 'open').length;

        // Fetch applications for all jobs
        const allApplications: Application[] = [];
        
        for (const job of jobs) {
          const appsResponse = await fetch(`http://localhost:5000/api/applications/job/${job._id}`, {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (appsResponse.ok) {
            const appsData = await appsResponse.json();
            allApplications.push(...(appsData.data || []));
          }
        }

        const interviews = allApplications.filter(a => a.status === 'interview').length;

        setStats({
          jobs: jobs.length,
          openJobs,
          totalApps: allApplications.length,
          interviews,
        });

        // Sort by date and get recent 5
        const sorted = allApplications.sort((a, b) => 
          new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime()
        );
        setRecentApps(sorted.slice(0, 5));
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
        <h1 className="page-title">Recruiter Dashboard</h1>
        <p className="page-description">Manage your recruitment pipeline</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Jobs" value={stats.jobs} icon={Briefcase} />
        <StatCard title="Open Positions" value={stats.openJobs} icon={TrendingUp} />
        <StatCard title="Total Applications" value={stats.totalApps} icon={FileText} />
        <StatCard title="Interviews" value={stats.interviews} icon={Users} />
      </div>
      <Card>
        <CardHeader><CardTitle>Recent Applications</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : recentApps.length === 0 ? (
            <p className="text-sm text-muted-foreground">No applications received yet.</p>
          ) : (
            <div className="space-y-3">
              {recentApps.map(app => (
                <div key={app._id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="font-medium text-sm">{app.applicantId?.name || 'Unknown'}</p>
                    <p className="text-xs text-muted-foreground">Applied for {app.jobId?.title} · {new Date(app.appliedAt).toLocaleDateString()}</p>
                  </div>
                  <span className={`status-badge status-${app.status}`}>{app.status}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
