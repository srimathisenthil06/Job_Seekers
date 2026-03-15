import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

export default function PostJob() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', skills_required: '', experience_required: '',
    location: '', salary_range: '', job_type: 'full-time' as 'full-time' | 'part-time' | 'contract' | 'internship',
  });

  const update = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Get token from localStorage
    const token = localStorage.getItem('token');
    
    if (!token) {
      toast.error('Please login to continue');
      navigate('/auth');
      return;
    }
    
    setLoading(true);
    
    try {
      const response = await fetch('http://localhost:5000/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          skillsRequired: form.skills_required.split(',').map(s => s.trim()).filter(Boolean),
          experienceRequired: form.experience_required,
          location: form.location,
          salaryRange: form.salary_range,
          jobType: form.job_type,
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
        throw new Error(data.message || 'Failed to create job');
      }

      toast.success('Job posted successfully!');
      navigate('/recruiter/jobs');
    } catch (error: any) {
      toast.error(error.message || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in max-w-2xl">
      <div className="page-header">
        <h1 className="page-title">Post a Job</h1>
        <p className="page-description">Create a new job listing</p>
      </div>
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2"><Label>Job Title</Label><Input value={form.title} onChange={e => update('title', e.target.value)} required /></div>
            <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={e => update('description', e.target.value)} required rows={5} /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Location</Label><Input value={form.location} onChange={e => update('location', e.target.value)} placeholder="e.g. New York, Remote" /></div>
              <div className="space-y-2"><Label>Salary Range</Label><Input value={form.salary_range} onChange={e => update('salary_range', e.target.value)} placeholder="e.g. $80k-$120k" /></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Experience Required</Label><Input value={form.experience_required} onChange={e => update('experience_required', e.target.value)} placeholder="e.g. 3-5 years" /></div>
              <div className="space-y-2">
                <Label>Job Type</Label>
                <Select value={form.job_type} onValueChange={v => update('job_type', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full-time">Full-time</SelectItem>
                    <SelectItem value="part-time">Part-time</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                    <SelectItem value="internship">Internship</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2"><Label>Skills Required (comma-separated)</Label><Input value={form.skills_required} onChange={e => update('skills_required', e.target.value)} placeholder="React, TypeScript, Node.js" /></div>
            <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Posting...' : 'Post Job'}</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
