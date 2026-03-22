import { Link } from 'react-router-dom';
import './Landing.css';

const Landing = () => {
  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg-effects">
          <div className="hero-orb orb-1"></div>
          <div className="hero-orb orb-2"></div>
          <div className="hero-orb orb-3"></div>
          <div className="hero-grid"></div>
        </div>

        <div className="hero-content">
          <div className="hero-badge fade-in">
            <span className="badge-dot"></span>
            AI-Powered Resume Analysis
          </div>

          <h1 className="hero-title fade-in">
            Transform Your Resume
            <br />
            <span className="gradient-text">Into Your Dream Job</span>
          </h1>

          <p className="hero-subtitle fade-in">
            Get instant AI-powered analysis, personalized improvement suggestions,
            and smart job matching — all in one powerful platform.
          </p>

          <div className="hero-actions fade-in">
            <Link to="/register" className="hero-btn primary">
              Get Started Free
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
            <Link to="/login" className="hero-btn secondary">
              Sign In
            </Link>
          </div>

          <div className="hero-stats fade-in">
            <div className="hero-stat">
              <span className="stat-number">10K+</span>
              <span className="stat-text">Resumes Analyzed</span>
            </div>
            <div className="hero-stat-divider"></div>
            <div className="hero-stat">
              <span className="stat-number">95%</span>
              <span className="stat-text">Accuracy Rate</span>
            </div>
            <div className="hero-stat-divider"></div>
            <div className="hero-stat">
              <span className="stat-number">500+</span>
              <span className="stat-text">Jobs Matched</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="section-header">
          <h2 className="section-title">
            Everything You Need to
            <span className="gradient-text"> Land Your Dream Job</span>
          </h2>
          <p className="section-subtitle">
            Powerful AI tools designed to give your career the competitive edge it deserves
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon" style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <polyline points="14,2 14,8 20,8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </div>
            <h3>AI Resume Analysis</h3>
            <p>Get an instant, comprehensive score with detailed feedback on strengths, weaknesses, and actionable improvements.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
              </svg>
            </div>
            <h3>Smart Job Matching</h3>
            <p>Our AI matches your skills with relevant job listings, showing compatibility scores and skill gap analysis.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="7,10 12,15 17,10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            </div>
            <h3>PDF Reports</h3>
            <p>Download beautifully formatted PDF reports of your resume analysis to share with mentors or career advisors.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon" style={{ background: 'linear-gradient(135deg, #ec4899, #db2777)' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
              </svg>
            </div>
            <h3>AI Career Coach</h3>
            <p>Chat with our AI assistant for personalized career advice, interview tips, and skill development guidance.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon" style={{ background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
              </svg>
            </div>
            <h3>Skill Insights</h3>
            <p>Discover your strongest skills, identify gaps, and get recommendations for in-demand technologies to learn.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon" style={{ background: 'linear-gradient(135deg, #06b6d4, #0891b2)' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12,6 12,12 16,14" />
              </svg>
            </div>
            <h3>Resume History</h3>
            <p>Track all your uploaded resumes and analyses over time — see your progress and growth at a glance.</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works">
        <div className="section-header">
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">Three simple steps to elevate your career</p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <div className="step-number">01</div>
            <h3>Upload Your Resume</h3>
            <p>Drag and drop your PDF resume — our parser extracts skills, experience, and education instantly.</p>
          </div>
          <div className="step-connector">
            <svg width="40" height="24" viewBox="0 0 40 24" fill="none" stroke="var(--primary-500)" strokeWidth="2">
              <path d="M0 12h36M30 6l6 6-6 6" />
            </svg>
          </div>
          <div className="step-card">
            <div className="step-number">02</div>
            <h3>Get AI Analysis</h3>
            <p>Our AI evaluates your resume against industry standards, providing a detailed score and feedback.</p>
          </div>
          <div className="step-connector">
            <svg width="40" height="24" viewBox="0 0 40 24" fill="none" stroke="var(--primary-500)" strokeWidth="2">
              <path d="M0 12h36M30 6l6 6-6 6" />
            </svg>
          </div>
          <div className="step-card">
            <div className="step-number">03</div>
            <h3>Land Your Dream Job</h3>
            <p>Browse matched jobs, improve your resume with AI suggestions, and apply with confidence.</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-card">
          <div className="cta-glow"></div>
          <h2>Ready to Supercharge Your Career?</h2>
          <p>Join thousands of professionals who&apos;ve transformed their resumes with AI.</p>
          <Link to="/register" className="hero-btn primary">
            Start For Free
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Landing;
