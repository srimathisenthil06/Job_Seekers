import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import StatusBadge from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { Trash2, Edit, XCircle, CheckCircle } from 'lucide-react';

interface Job {
  _id: string;
  title: string;
  description: string;
  location: string;
  jobType: string;
  status: string;
  createdAt: string;
  skillsRequired: string[];
  experienceRequired: string;
  salaryRange: string;
}

export default function MyJobs() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const token = localStorage.getItem('token');
    
    if (!token) {
      toast.error('Please login to continue');
      navigate('/auth');
      return;
    }
    
    try {
      const response = await fetch('http://localhost:5000/api/jobs/my/jobs', {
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
        throw new Error(data.message || 'Failed to fetch jobs');
      }

      setJobs(data.data || []);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const toggleStatus = async (id: string, current: string) => {
    const token = localStorage.getItem('token');
    
    if (!token) {
      toast.error('Please login to continue');
      navigate('/auth');
      return;
    }
    
    const newStatus = current === 'open' ? 'closed' : 'open';
    
    try {
      const response = await fetch(`http://localhost:5000/api/jobs/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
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
        throw new Error(data.message || 'Failed to update job');
      }

      toast.success(`Job ${newStatus === 'open' ? 'reopened' : 'closed'}`);
      load();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update job status');
    }
  };

  const deleteJob = async (id: string) => {
    const token = localStorage.getItem('token');
    
    if (!token) {
      toast.error('Please login to continue');
      navigate('/auth');
      return;
    }
    
    try {
      const response = await fetch(`http://localhost:5000/api/jobs/${id}`, {
        method: 'DELETE',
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
        throw new Error(data.message || 'Failed to delete job');
      }

      toast.success('Job deleted');
      load();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete job');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">My Jobs</h1>
        <p className="page-description">Manage your job postings</p>
      </div>
      {loading ? (
        <Card><CardContent className="p-12 text-center text-muted-foreground">Loading jobs...</CardContent></Card>
      ) : jobs.length === 0 ? (
        <Card><CardContent className="p-12 text-center text-muted-foreground">No jobs posted yet.</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {jobs.map(job => (
            <Card key={job._id}>
              <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium">{job.title}</h3>
                    <StatusBadge status={job.status} />
                  </div>
                  <p className="text-sm text-muted-foreground">{job.location || 'Remote'} · {job.jobType} · Posted {new Date(job.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => toggleStatus(job._id, job.status)}>
                    {job.status === 'open' ? <><XCircle className="h-4 w-4 mr-1" />Close</> : <><CheckCircle className="h-4 w-4 mr-1" />Reopen</>}
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => deleteJob(job._id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
