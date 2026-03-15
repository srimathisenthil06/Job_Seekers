import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import StatusBadge from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

const statuses = ['applied', 'shortlisted', 'interview', 'rejected', 'selected'] as const;

interface Job {
  _id: string;
  title: string;
}

interface Application {
  _id: string;
  jobId: {
    _id: string;
    title: string;
  };
  applicantId: {
    _id: string;
    name: string;
    email: string;
  };
  status: string;
  appliedAt: string;
  recruiterFeedback?: string;
  statusHistory: any[];
}

export default function RecruiterApplicants() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState<Application[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<string>('all');
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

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

      const myJobs = jobsData.data || [];
      setJobs(myJobs);

      if (myJobs.length === 0) {
        setLoading(false);
        return;
      }

      // Fetch applications for all jobs
      const allApplications: Application[] = [];
      
      for (const job of myJobs) {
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

      setApplications(allApplications);
      
      // Initialize feedback map
      const fm: Record<string, string> = {};
      allApplications.forEach(a => { 
        fm[a._id] = a.recruiterFeedback || ''; 
      });
      setFeedbackMap(fm);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (appId: string, newStatus: string) => {
    const token = localStorage.getItem('token');
    
    if (!token) {
      toast.error('Please login to continue');
      navigate('/auth');
      return;
    }
    
    try {
      const response = await fetch(`http://localhost:5000/api/applications/${appId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: newStatus,
          recruiterFeedback: feedbackMap[appId] || undefined,
        }),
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
        throw new Error(data.message || 'Failed to update status');
      }

      toast.success(`Status updated to ${newStatus}`);
      load();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update application status');
    }
  };

  const saveFeedback = async (appId: string) => {
    const token = localStorage.getItem('token');
    
    if (!token) {
      toast.error('Please login to continue');
      navigate('/auth');
      return;
    }

    const app = applications.find(a => a._id === appId);
    if (!app) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/applications/${appId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: app.status,
          recruiterFeedback: feedbackMap[appId],
        }),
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
        throw new Error(data.message || 'Failed to save feedback');
      }

      toast.success('Feedback saved');
      load();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save feedback');
    }
  };

  const filtered = selectedJob === 'all' 
    ? applications 
    : applications.filter(a => a.jobId._id === selectedJob);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Applicants</h1>
        <p className="page-description">Review and manage applications</p>
      </div>
      <div className="mb-6">
        <Select value={selectedJob} onValueChange={setSelectedJob}>
          <SelectTrigger className="w-full sm:w-64"><SelectValue placeholder="Filter by job" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Jobs</SelectItem>
            {jobs.map(j => <SelectItem key={j._id} value={j._id}>{j.title}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      {loading ? (
        <Card><CardContent className="p-12 text-center text-muted-foreground">Loading applications...</CardContent></Card>
      ) : filtered.length === 0 ? (
        <Card><CardContent className="p-12 text-center text-muted-foreground">No applications found.</CardContent></Card>
      ) : (
        <div className="space-y-4">
          {filtered.map(app => (
            <Card key={app._id}>
              <CardContent className="p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="font-medium">{app.applicantId?.name || 'Unknown'}</p>
                    <p className="text-sm text-muted-foreground">{app.applicantId?.email} · Applied for {app.jobId?.title}</p>
                    <p className="text-xs text-muted-foreground">Applied {new Date(app.appliedAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={app.status} />
                    <Select value={app.status} onValueChange={v => updateStatus(app._id, v)}>
                      <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {statuses.map(s => <SelectItem key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Textarea
                    placeholder="Add feedback..."
                    value={feedbackMap[app._id] || ''}
                    onChange={e => setFeedbackMap(m => ({ ...m, [app._id]: e.target.value }))}
                    rows={2}
                    className="flex-1"
                  />
                  <Button variant="outline" size="sm" onClick={() => saveFeedback(app._id)}>Save</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
