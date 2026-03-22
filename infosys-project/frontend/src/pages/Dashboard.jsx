import { useState, useEffect } from 'react';
import { uploadAPI, analysisAPI, jobsAPI, recommendationsAPI } from '../services/api';
import { generateAnalysisPDF } from '../services/pdfExport';
import { toast } from '../components/Toast';
import './Dashboard.css';

const Dashboard = () => {
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scraping, setScraping] = useState(false);
  const [jobQuery, setJobQuery] = useState('');
  const [jobLocation, setJobLocation] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [error, setError] = useState('');

  useEffect(() => {
    loadResumes();
  }, []);

  const loadResumes = async () => {
    try {
      const res = await uploadAPI.getResumes();
      setResumes(res.data.resumes);
      if (res.data.resumes.length > 0) {
        const latest = res.data.resumes[0];
        setSelectedResume(latest);
        if (latest.isAnalyzed) {
          const analysisRes = await analysisAPI.getAnalysis(latest._id);
          setAnalysis(analysisRes.data.analysis);
        }
        try {
          const recRes = await recommendationsAPI.getRecommendations(latest._id);
          setRecommendations(recRes.data.recommendations || []);
        } catch {
          // No recommendations yet
        }
      }
    } catch (err) {
      setError('Failed to load resumes');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async (resumeId) => {
    try {
      setLoading(true);
      const res = await analysisAPI.analyze(resumeId);
      setAnalysis(res.data.analysis);
      toast.success('Resume analyzed successfully!');
    } catch (err) {
      setError('Analysis failed');
      toast.error('Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleScrapeJobs = async () => {
    if (!jobQuery) return;
    setScraping(true);
    setError('');
    try {
      await jobsAPI.scrapeJobs(jobQuery, jobLocation);
      if (selectedResume) {
        const recRes = await recommendationsAPI.getRecommendations(selectedResume._id);
        setRecommendations(recRes.data.recommendations || []);
      }
      setActiveTab('jobs');
      toast.success('Jobs found successfully!');
    } catch (err) {
      setError('Job search failed');
      toast.error('Job search failed');
    } finally {
      setScraping(false);
    }
  };

  const handleDownloadPDF = () => {
    if (analysis) {
      generateAnalysisPDF(analysis, selectedResume?.originalName || 'Resume');
      toast.success('PDF report downloaded!');
    }
  };

  const handleDeleteResume = async (resumeId) => {
    try {
      await uploadAPI.deleteResume(resumeId);
      toast.success('Resume deleted');
      if (selectedResume?._id === resumeId) {
        setSelectedResume(null);
        setAnalysis(null);
      }
      loadResumes();
    } catch {
      toast.error('Failed to delete resume');
    }
  };

  const handleSelectResume = async (resume) => {
    setSelectedResume(resume);
    if (resume?.isAnalyzed) {
      try {
        const res = await analysisAPI.getAnalysis(resume._id);
        setAnalysis(res.data.analysis);
      } catch {
        setAnalysis(null);
      }
    } else {
      setAnalysis(null);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 75) return 'var(--accent-400)';
    if (score >= 50) return 'var(--warning-400)';
    return 'var(--danger-400)';
  };

  const getScoreGrade = (score) => {
    if (score >= 90) return 'A+';
    if (score >= 80) return 'A';
    if (score >= 70) return 'B+';
    if (score >= 60) return 'B';
    if (score >= 50) return 'C';
    return 'D';
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading && resumes.length === 0) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (resumes.length === 0) {
    return (
      <div className="dashboard-empty fade-in">
        <div className="empty-icon">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="var(--gray-500)" strokeWidth="1">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <polyline points="14,2 14,8 20,8" />
          </svg>
        </div>
        <h2>No resumes yet</h2>
        <p>Upload your first resume to get AI-powered insights and job recommendations</p>
        <a href="/upload" className="empty-action-btn">Upload Resume →</a>
      </div>
    );
  }

  return (
    <div className="dashboard fade-in">
      {/* Header */}
      <div className="dash-header">
        <div>
          <h1>Dashboard</h1>
          <p>Your resume insights and job recommendations</p>
        </div>
        {selectedResume && (
          <div className="resume-selector">
            <select
              value={selectedResume?._id || ''}
              onChange={async (e) => {
                const resume = resumes.find((r) => r._id === e.target.value);
                handleSelectResume(resume);
              }}
            >
              {resumes.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.originalName}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {error && <div className="dash-error">{error}</div>}

      {/* Tabs */}
      <div className="dash-tabs">
        {['overview', 'analysis', 'jobs', 'skills', 'history'].map((tab) => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="overview-tab slide-up">
            {/* Score Cards */}
            <div className="stat-cards">
              <div className="stat-card">
                <div className="stat-icon score-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                    <polyline points="22,4 12,14.01 9,11.01" />
                  </svg>
                </div>
                <div className="stat-info">
                  <span className="stat-label">Resume Score</span>
                  <span className="stat-value" style={{ color: getScoreColor(analysis?.overallScore || 0) }}>
                    {analysis ? `${analysis.overallScore}/100` : 'Not analyzed'}
                  </span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon skills-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
                  </svg>
                </div>
                <div className="stat-info">
                  <span className="stat-label">Skills Found</span>
                  <span className="stat-value">{selectedResume?.parsedData?.skills?.length || 0}</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon grade-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                    <line x1="9" y1="9" x2="9.01" y2="9" />
                    <line x1="15" y1="9" x2="15.01" y2="9" />
                  </svg>
                </div>
                <div className="stat-info">
                  <span className="stat-label">Grade</span>
                  <span className="stat-value">{analysis ? getScoreGrade(analysis.overallScore) : '—'}</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon match-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                    <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
                  </svg>
                </div>
                <div className="stat-info">
                  <span className="stat-label">Job Matches</span>
                  <span className="stat-value">{recommendations.length}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="quick-actions">
              {!analysis && selectedResume && (
                <button className="action-btn primary" onClick={() => handleAnalyze(selectedResume._id)}>
                  🔍 Analyze Resume
                </button>
              )}
              {analysis && (
                <button className="action-btn pdf-btn" onClick={handleDownloadPDF}>
                  📥 Download PDF Report
                </button>
              )}
              <div className="job-search-inline">
                <input
                  type="text"
                  placeholder="Search jobs (e.g., React Developer)"
                  value={jobQuery}
                  onChange={(e) => setJobQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleScrapeJobs()}
                />
                <input
                  type="text"
                  placeholder="Location"
                  value={jobLocation}
                  onChange={(e) => setJobLocation(e.target.value)}
                  className="location-input"
                />
                <button className="action-btn accent" onClick={handleScrapeJobs} disabled={scraping || !jobQuery}>
                  {scraping ? '⏳ Searching...' : '🔎 Find Jobs'}
                </button>
              </div>
            </div>

            {/* Summary */}
            {analysis?.summary && (
              <div className="summary-card">
                <h3>📋 Resume Summary</h3>
                <p>{analysis.summary}</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'analysis' && (
          <div className="analysis-tab slide-up">
            {analysis ? (
              <>
                {/* Score Ring */}
                <div className="score-ring-container">
                  <div className="score-ring" style={{ '--score': analysis.overallScore, '--color': getScoreColor(analysis.overallScore) }}>
                    <svg viewBox="0 0 120 120">
                      <circle cx="60" cy="60" r="54" fill="none" stroke="var(--border-color)" strokeWidth="8" />
                      <circle
                        cx="60" cy="60" r="54" fill="none"
                        stroke={getScoreColor(analysis.overallScore)}
                        strokeWidth="8"
                        strokeDasharray={`${(analysis.overallScore / 100) * 339.292} 339.292`}
                        strokeLinecap="round"
                        transform="rotate(-90 60 60)"
                        style={{ transition: 'stroke-dasharray 1s ease' }}
                      />
                    </svg>
                    <div className="score-ring-text">
                      <span className="ring-score">{analysis.overallScore}</span>
                      <span className="ring-label">Score</span>
                    </div>
                  </div>
                  <p className="experience-badge">{analysis.experienceLevel}</p>
                  <button className="action-btn pdf-btn" onClick={handleDownloadPDF} style={{ marginTop: '1rem' }}>
                    📥 Download PDF Report
                  </button>
                </div>

                <div className="analysis-grid">
                  <div className="analysis-card strengths-card">
                    <h3>✅ Strengths</h3>
                    <ul>
                      {analysis.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="analysis-card weaknesses-card">
                    <h3>⚠️ Areas to Improve</h3>
                    <ul>
                      {analysis.weaknesses.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="analysis-card suggestions-card">
                    <h3>💡 Suggestions</h3>
                    <ul>
                      {analysis.suggestions.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="analysis-card keywords-card">
                    <h3>🔑 Keyword Analysis</h3>
                    <div className="keyword-section">
                      <h4>Top Keywords</h4>
                      <div className="keyword-tags">
                        {analysis.keywordAnalysis.topKeywords.map((kw, i) => (
                          <span key={i} className="keyword-tag found">{kw}</span>
                        ))}
                      </div>
                    </div>
                    <div className="keyword-section">
                      <h4>Missing Keywords</h4>
                      <div className="keyword-tags">
                        {analysis.keywordAnalysis.missingKeywords.map((kw, i) => (
                          <span key={i} className="keyword-tag missing">{kw}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="no-analysis">
                <h3>No analysis available</h3>
                <p>Click below to analyze your resume with AI</p>
                {selectedResume && (
                  <button className="action-btn primary" onClick={() => handleAnalyze(selectedResume._id)}>
                    Analyze Now
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'jobs' && (
          <div className="jobs-tab slide-up">
            <div className="job-search-bar">
              <input
                type="text"
                placeholder="Job title or skill (e.g., React Developer)"
                value={jobQuery}
                onChange={(e) => setJobQuery(e.target.value)}
              />
              <input
                type="text"
                placeholder="Location"
                value={jobLocation}
                onChange={(e) => setJobLocation(e.target.value)}
              />
              <button onClick={handleScrapeJobs} disabled={scraping || !jobQuery}>
                {scraping ? 'Searching...' : 'Search Jobs'}
              </button>
            </div>

            {recommendations.length > 0 ? (
              <div className="job-cards">
                {recommendations.map((rec, i) => (
                  <div key={i} className="job-card">
                    <div className="job-card-header">
                      <div>
                        <h3>{rec.job?.title || 'Job Title'}</h3>
                        <p className="company-name">{rec.job?.company || 'Company'}</p>
                      </div>
                      <div className="match-score" style={{ '--color': getScoreColor(rec.matchScore) }}>
                        <span className="match-value">{rec.matchScore}%</span>
                        <span className="match-label">Match</span>
                      </div>
                    </div>
                    <p className="job-location">📍 {rec.job?.location || 'Not specified'}</p>
                    {rec.matchedSkills?.length > 0 && (
                      <div className="matched-skills">
                        <span className="skills-label">Matched:</span>
                        {rec.matchedSkills.map((s, j) => (
                          <span key={j} className="skill-tag matched">{s}</span>
                        ))}
                      </div>
                    )}
                    {rec.missingSkills?.length > 0 && (
                      <div className="missing-skills">
                        <span className="skills-label">To learn:</span>
                        {rec.missingSkills.map((s, j) => (
                          <span key={j} className="skill-tag missing">{s}</span>
                        ))}
                      </div>
                    )}
                    <div className="job-card-footer">
                      <div className="match-reasons">
                        {rec.matchReasons?.map((r, j) => (
                          <span key={j} className="reason-tag">{r}</span>
                        ))}
                      </div>
                      {rec.job?.url && (
                        <a href={rec.job.url} target="_blank" rel="noopener noreferrer" className="apply-btn">
                          View Job →
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-jobs">
                <h3>No job recommendations yet</h3>
                <p>Search for jobs above to get personalized recommendations</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'skills' && (
          <div className="skills-tab slide-up">
            <h2>Your Skills Profile</h2>
            {selectedResume?.parsedData?.skills?.length > 0 ? (
              <div className="skills-grid">
                {selectedResume.parsedData.skills.map((skill, i) => (
                  <div key={i} className="skill-card" style={{ animationDelay: `${i * 50}ms` }}>
                    <div className="skill-icon">
                      {skill.charAt(0).toUpperCase()}
                    </div>
                    <span className="skill-name">{skill}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-skills-msg">No skills extracted yet. Upload and analyze a resume to see your skills.</p>
            )}

            {analysis?.keywordAnalysis?.missingKeywords?.length > 0 && (
              <div className="recommended-skills">
                <h3>🎯 Recommended Skills to Add</h3>
                <div className="skills-grid">
                  {analysis.keywordAnalysis.missingKeywords.map((skill, i) => (
                    <div key={i} className="skill-card recommended" style={{ animationDelay: `${i * 50}ms` }}>
                      <div className="skill-icon rec">+</div>
                      <span className="skill-name">{skill}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="history-tab slide-up">
            <div className="history-header">
              <h2>Resume History</h2>
              <p className="history-count">{resumes.length} resume{resumes.length !== 1 ? 's' : ''} uploaded</p>
            </div>

            <div className="history-timeline">
              {resumes.map((resume, i) => (
                <div
                  key={resume._id}
                  className={`history-item ${selectedResume?._id === resume._id ? 'selected' : ''}`}
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div className="history-marker">
                    <div className="marker-dot"></div>
                    {i < resumes.length - 1 && <div className="marker-line"></div>}
                  </div>

                  <div className="history-card">
                    <div className="history-card-header">
                      <div className="history-info">
                        <div className="history-file-icon">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                            <polyline points="14,2 14,8 20,8" />
                          </svg>
                        </div>
                        <div>
                          <h4 className="history-filename">{resume.originalName}</h4>
                          <span className="history-date">{formatDate(resume.createdAt)}</span>
                        </div>
                      </div>
                      <div className="history-status">
                        {resume.isAnalyzed ? (
                          <span className="status-badge analyzed">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                              <polyline points="20,6 9,17 4,12" />
                            </svg>
                            Analyzed
                          </span>
                        ) : (
                          <span className="status-badge pending">Pending</span>
                        )}
                      </div>
                    </div>

                    <div className="history-details">
                      <div className="history-meta">
                        <span className="meta-item">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
                          </svg>
                          {resume.parsedData?.skills?.length || 0} skills
                        </span>
                        {resume.analysis?.overallScore && (
                          <span className="meta-item" style={{ color: getScoreColor(resume.analysis.overallScore) }}>
                            Score: {resume.analysis.overallScore}/100
                          </span>
                        )}
                      </div>

                      <div className="history-actions">
                        <button
                          className="history-action-btn view"
                          onClick={() => {
                            handleSelectResume(resume);
                            setActiveTab('overview');
                          }}
                        >
                          View
                        </button>
                        {!resume.isAnalyzed && (
                          <button
                            className="history-action-btn analyze"
                            onClick={() => {
                              handleSelectResume(resume);
                              handleAnalyze(resume._id);
                            }}
                          >
                            Analyze
                          </button>
                        )}
                        <button
                          className="history-action-btn delete"
                          onClick={() => handleDeleteResume(resume._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
