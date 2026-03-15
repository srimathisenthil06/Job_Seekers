import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import StatusBadge from '@/components/StatusBadge';
import { toast } from 'sonner';
import { MapPin, Clock, DollarSign, Search } from 'lucide-react';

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

export default function BrowseJobs() {
  const { session, role } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [appliedJobIds, setAppliedJobIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        // Fetch all open jobs
        const jobsResponse = await fetch('http://localhost:5000/api/jobs?status=open');
        const jobsData = await jobsResponse.json();
        
        if (jobsResponse.ok) {
          setJobs(jobsData.data || []);
        }

        // Fetch user's applications if logged in
        const token = localStorage.getItem('token');
        if (token) {
          const appsResponse = await fetch('http://localhost:5000/api/applications/my', {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });
          
          if (appsResponse.ok) {
            const appsData = await appsResponse.json();
            const jobIds = (appsData.data || []).map((app: any) => app.jobId?._id || app.jobId);
            setAppliedJobIds(new Set(jobIds));
          }
        }
      } catch (error: any) {
        toast.error('Failed to load jobs');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleApply = async (jobId: string) => {
    const token = localStorage.getItem('token');
    
    if (!token || role !== 'applicant') { 
      toast.error('Please login as an applicant to apply'); 
      return; 
    }
    
    try {
      const response = await fetch(`http://localhost:5000/api/applications/${jobId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          toast.error('Session expired. Please login again');
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          return;
        }
        throw new Error(data.message || 'Failed to submit application');
      }

      setAppliedJobIds(prev => new Set(prev).add(jobId));
      toast.success('Application submitted!');
    } catch (error: any) {
      if (error.message.includes('already applied')) {
        toast.error('Already applied to this job');
      } else {
        toast.error(error.message || 'Failed to submit application');
      }
    }
  };

  const filtered = jobs.filter(j => {
    const matchSearch = !search || j.title.toLowerCase().includes(search.toLowerCase()) || (j.skillsRequired || []).some((s: string) => s.toLowerCase().includes(search.toLowerCase()));
    const matchLocation = !locationFilter || locationFilter === 'all' || (j.location || '').toLowerCase().includes(locationFilter.toLowerCase());
    return matchSearch && matchLocation;
  });

  const locations = [...new Set(jobs.map(j => j.location).filter(Boolean))];

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Browse Jobs</h1>
        <p className="page-description">{filtered.length} open positions</p>
      </div>
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by title or skill..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={locationFilter} onValueChange={setLocationFilter}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="All locations" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All locations</SelectItem>
            {locations.map(l => <SelectItem key={l} value={l!}>{l}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      {loading ? (
        <p className="text-center text-muted-foreground py-12">Loading jobs...</p>
      ) : (
        <div className="grid gap-4">
          {filtered.map(job => (
            <Card key={job._id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-heading font-semibold text-lg">{job.title}</h3>
                      <StatusBadge status={job.status} />
                    </div>
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{job.description}</p>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      {job.location && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.location}</span>}
                      {job.experienceRequired && <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{job.experienceRequired}</span>}
                      {job.salaryRange && <span className="flex items-center gap-1"><DollarSign className="h-3.5 w-3.5" />{job.salaryRange}</span>}
                    </div>
                    {job.skillsRequired?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {job.skillsRequired.map((s: string) => (
                          <span key={s} className="px-2 py-0.5 bg-primary/10 text-primary rounded-md text-xs font-medium">{s}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  {role === 'applicant' && (
                    <Button onClick={() => handleApply(job._id)} disabled={appliedJobIds.has(job._id)} variant={appliedJobIds.has(job._id) ? 'secondary' : 'default'} className="shrink-0">
                      {appliedJobIds.has(job._id) ? 'Applied' : 'Apply Now'}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
          {filtered.length === 0 && <p className="text-center text-muted-foreground py-12">No jobs found matching your criteria.</p>}
        </div>
      )}
    </div>
  );
}
