import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Search, Users, BarChart3, ArrowRight, CheckCircle } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#eff6ff' }}>
      {/* Navbar */}
      <header className="sticky top-0 z-50" style={{ backgroundColor: '#1e3a8a', borderBottom: '1px solid #1e40af' }}>
        <div className="container flex items-center justify-between h-16">
          <Link to="/" className="flex items-center">
            <h1 className="font-heading font-bold text-xl" style={{ color: '#ffffff' }}>JobSeekers</h1>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/jobs">
              <Button 
                variant="ghost" 
                className="hover:bg-blue-800/50"
                style={{ color: '#ffffff' }}
              >
                Browse Jobs
              </Button>
            </Link>
            <Link to="/auth">
              <Button 
                size="default"
                className="hover:bg-blue-700"
                style={{ backgroundColor: '#3b82f6', color: '#ffffff' }}
              >
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container py-24 text-center">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-extrabold tracking-tight max-w-3xl mx-auto leading-tight" style={{ color: '#0f172a' }}>
          Smart Recruitment Made{' '}
          <span style={{ color: '#2563eb' }}>Simple</span>
        </h1>
        <p className="mt-6 text-lg max-w-xl mx-auto" style={{ color: '#64748b' }}>
          Streamline your hiring process with our intelligent applicant tracking system. Post jobs, track applications, and find the best talent — all in one place.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/auth">
            <Button 
              size="lg" 
              className="gap-2 hover:bg-blue-700 transition-colors"
              style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
            >
              Start Hiring <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link to="/jobs">
            <Button 
              size="lg" 
              variant="outline"
              className="hover:bg-blue-50 transition-colors"
              style={{ 
                borderColor: '#2563eb', 
                color: '#2563eb',
                backgroundColor: 'transparent'
              }}
            >
              Browse Jobs
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="container py-20" style={{ borderTop: '1px solid #e2e8f0' }}>
        <h2 className="text-3xl font-heading font-bold text-center mb-12" style={{ color: '#0f172a' }}>
          Everything you need to hire smarter
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Search, title: 'Smart Job Matching', desc: 'Post jobs and let qualified candidates find you with smart search and filtering.' },
            { icon: Users, title: 'Pipeline Management', desc: 'Track every applicant through your hiring funnel — from applied to selected.' },
            { icon: BarChart3, title: 'Analytics & Reports', desc: 'Get real-time insights on your recruitment metrics and pipeline health.' },
          ].map(f => (
            <div 
              key={f.title} 
              className="rounded-xl border p-6 shadow-sm hover:shadow-md transition-shadow text-center"
              style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0' }}
            >
              <div 
                className="h-12 w-12 rounded-xl flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: '#dbeafe' }}
              >
                <f.icon className="h-6 w-6" style={{ color: '#2563eb' }} />
              </div>
              <h3 className="font-heading font-semibold text-lg mb-2" style={{ color: '#0f172a' }}>
                {f.title}
              </h3>
              <p className="text-sm" style={{ color: '#64748b' }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="container py-20" style={{ borderTop: '1px solid #e2e8f0' }}>
        <h2 className="text-3xl font-heading font-bold text-center mb-12" style={{ color: '#0f172a' }}>
          How it works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: '1', title: 'Create Account', desc: 'Sign up as a recruiter or job seeker' },
            { step: '2', title: 'Post or Browse', desc: 'Post jobs or browse open positions' },
            { step: '3', title: 'Apply & Track', desc: 'Submit applications and track status' },
            { step: '4', title: 'Hire the Best', desc: 'Review, interview, and make offers' },
          ].map(s => (
            <div key={s.step} className="text-center">
              <div 
                className="h-10 w-10 rounded-full flex items-center justify-center mx-auto mb-3"
                style={{ backgroundColor: '#2563eb' }}
              >
                <span className="font-bold" style={{ color: '#ffffff' }}>
                  {s.step}
                </span>
              </div>
              <h3 className="font-heading font-semibold mb-1" style={{ color: '#0f172a' }}>
                {s.title}
              </h3>
              <p className="text-sm" style={{ color: '#64748b' }}>
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container py-20 text-center" style={{ borderTop: '1px solid #e2e8f0' }}>
        <div 
          className="rounded-2xl p-12 max-w-3xl mx-auto"
          style={{ backgroundColor: '#2563eb' }}
        >
          <h2 className="text-3xl font-heading font-bold mb-4" style={{ color: '#ffffff' }}>
            Ready to transform your hiring?
          </h2>
          <p className="mb-6" style={{ color: '#dbeafe' }}>
            Join hundreds of companies using JobSeekers to find top talent.
          </p>
          <Link to="/auth">
            <Button 
              size="lg" 
              className="gap-2 hover:bg-gray-100 transition-colors"
              style={{ backgroundColor: '#ffffff', color: '#2563eb' }}
            >
              Get Started Free <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ backgroundColor: '#1e293b', borderTop: '1px solid #334155' }}>
        <div className="container text-center py-8">
          <p className="text-sm" style={{ color: '#cbd5e1' }}>
            © {new Date().getFullYear()} JobSeekers. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
