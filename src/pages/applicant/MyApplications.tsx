import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import StatusBadge from '@/components/StatusBadge';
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
  recruiterFeedback?: string;
}

export default function MyApplications() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState<Application[]>([]);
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

        setApplications(data.data || []);
      } catch (error: any) {
        toast.error(error.message || 'Failed to load applications');
      } finally {
        setLoading(false);
      }
    };
    
    load();
  }, []);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">My Applications</h1>
        <p className="page-description">Track your application status</p>
      </div>
      {loading ? (
        <Card><CardContent className="p-12 text-center text-muted-foreground">Loading applications...</CardContent></Card>
      ) : applications.length === 0 ? (
        <Card><CardContent className="p-12 text-center text-muted-foreground">No applications yet.</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {applications.map(app => (
            <Card key={app._id}>
              <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{app.jobId?.title || 'Unknown Job'}</p>
                  <p className="text-sm text-muted-foreground">{app.jobId?.location || 'Remote'} · Applied {new Date(app.appliedAt).toLocaleDateString()}</p>
                  {app.recruiterFeedback && <p className="text-sm mt-1 text-muted-foreground italic">Feedback: {app.recruiterFeedback}</p>}
                </div>
                <StatusBadge status={app.status} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
