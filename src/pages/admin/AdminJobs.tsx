import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from '@/components/StatusBadge';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';

interface Job {
  _id: string;
  title: string;
  location: string;
  jobType: string;
  status: string;
  createdAt: string;
  recruiterId: {
    _id: string;
    name: string;
  };
}

export default function AdminJobs() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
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
        const response = await fetch('http://localhost:5000/api/jobs', {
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
    
    load();
  }, []);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">All Jobs</h1>
        <p className="page-description">Monitor all job postings</p>
      </div>
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-12 text-center text-muted-foreground">Loading jobs...</div>
          ) : jobs.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No jobs found</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Recruiter</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Posted</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {jobs.map(j => (
                  <TableRow key={j._id}>
                    <TableCell className="font-medium">{j.title}</TableCell>
                    <TableCell>{j.recruiterId?.name || '—'}</TableCell>
                    <TableCell>{j.location || 'Remote'}</TableCell>
                    <TableCell className="capitalize">{j.jobType}</TableCell>
                    <TableCell><StatusBadge status={j.status} /></TableCell>
                    <TableCell>{new Date(j.createdAt).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
