import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import StatCard from '@/components/StatCard';
import StatusBadge from '@/components/StatusBadge';
import { Briefcase, FileText, CheckCircle, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

interface Application {
  _id: string;
  jobId: {
    _id: string;
    title: string;
    location: string;
    status: string;
  };
  status: string;
  appliedAt: string;
}

export default function ApplicantOverview() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total: 0, shortlisted: 0, interviews: 0, selected: 0 });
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
        const response = await fetch('http://localhost:5000/api/applications/my', {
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
          throw new Error(data.message || 'Failed to fetch applications');
        }

        const apps = data.data || [];
        
        setRecentApps(apps.slice(0, 5));
        setStats({
          total: apps.length,
          shortlisted: apps.filter((a: Application) => a.status === 'shortlisted').length,
          interviews: apps.filter((a: Application) => a.status === 'interview').length,
          selected: apps.filter((a: Application) => a.status === 'selected').length,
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
        <h1 className="page-title">Dashboard</h1>
        <p className="page-description">Track your job applications</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Applications" value={stats.total} icon={FileText} />
        <StatCard title="Shortlisted" value={stats.shortlisted} icon={Clock} />
        <StatCard title="Interviews" value={stats.interviews} icon={Briefcase} />
        <StatCard title="Selected" value={stats.selected} icon={CheckCircle} />
      </div>
      <Card>
        <CardHeader><CardTitle>Recent Applications</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground text-sm">Loading...</p>
          ) : recentApps.length === 0 ? (
            <p className="text-muted-foreground text-sm">No applications yet. Browse jobs to get started!</p>
          ) : (
            <div className="space-y-3">
              {recentApps.map(app => (
                <div key={app._id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="font-medium text-sm">{app.jobId?.title || 'Unknown Job'}</p>
                    <p className="text-xs text-muted-foreground">{app.jobId?.location || 'Remote'} · Applied {new Date(app.appliedAt).toLocaleDateString()}</p>
                  </div>
                  <StatusBadge status={app.status} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
