import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export default function ApplicantProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [skills, setSkills] = useState('');
  const [education, setEducation] = useState('');
  const [experience, setExperience] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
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
        const response = await fetch('http://localhost:5000/api/users/profile', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (response.ok && data.data) {
          const profile = data.data;
          setSkills((profile.skills || []).join(', '));
          setEducation(profile.education || '');
          setExperience(profile.experience || '');
          setResumeUrl(profile.resumeUrl || '');
        }
      } catch (error: any) {
        // Profile might not exist yet, that's okay
      } finally {
        setLoading(false);
      }
    };
    
    load();
  }, []);

  const handleSave = async () => {
    const token = localStorage.getItem('token');
    
    if (!token) {
      toast.error('Please login to continue');
      navigate('/auth');
      return;
    }
    
    setSaving(true);
    
    try {
      const response = await fetch('http://localhost:5000/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          skills: skills.split(',').map(s => s.trim()).filter(Boolean),
          education,
          experience,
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
        throw new Error(data.message || 'Failed to save profile');
      }

      toast.success('Profile updated!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const token = localStorage.getItem('token');
    
    if (!token) {
      toast.error('Please login to continue');
      navigate('/auth');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('resume', file);

      const response = await fetch('http://localhost:5000/api/users/resume', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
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
        throw new Error(data.message || 'Failed to upload resume');
      }

      setResumeUrl(data.data.resumeUrl);
      toast.success('Resume uploaded!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to upload resume');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="animate-fade-in max-w-2xl">
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-description">Manage your profile and resume</p>
      </div>
      {loading ? (
        <Card><CardContent className="p-12 text-center text-muted-foreground">Loading profile...</CardContent></Card>
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Personal Info</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input value={user?.name || ''} disabled />
                <p className="text-xs text-muted-foreground">Name is set during registration</p>
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={user?.email || ''} disabled />
                <p className="text-xs text-muted-foreground">Email cannot be changed</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Professional Info</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Skills (comma-separated)</Label><Input value={skills} onChange={e => setSkills(e.target.value)} placeholder="React, TypeScript, Node.js" /></div>
              <div className="space-y-2"><Label>Education</Label><Textarea value={education} onChange={e => setEducation(e.target.value)} placeholder="Your educational background" /></div>
              <div className="space-y-2"><Label>Experience</Label><Textarea value={experience} onChange={e => setExperience(e.target.value)} placeholder="Your work experience" /></div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Resume</CardTitle></CardHeader>
            <CardContent>
              {resumeUrl && (
                <div className="mb-3">
                  <p className="text-sm text-muted-foreground mb-2">Current resume:</p>
                  <a href={`http://localhost:5000${resumeUrl}`} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                    View Resume
                  </a>
                </div>
              )}
              <Input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} disabled={uploading} />
              {uploading && <p className="text-sm text-muted-foreground mt-2">Uploading...</p>}
            </CardContent>
          </Card>
          <Button onClick={handleSave} disabled={saving} className="w-full">{saving ? 'Saving...' : 'Save Profile'}</Button>
        </div>
      )}
    </div>
  );
}
