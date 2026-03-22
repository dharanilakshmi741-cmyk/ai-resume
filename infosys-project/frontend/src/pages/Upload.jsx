import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadAPI, analysisAPI } from '../services/api';
import { generateAnalysisPDF } from '../services/pdfExport';
import { toast } from '../components/Toast';
import './Upload.css';

const Upload = () => {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped && dropped.type === 'application/pdf') {
      setFile(dropped);
      setError('');
    } else {
      setError('Please upload a PDF file');
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setError('');
    setUploading(true);

    try {
      const uploadRes = await uploadAPI.uploadResume(file);
      const resumeId = uploadRes.data.resume.id;

      setUploading(false);
      setAnalyzing(true);
      toast.info('Resume uploaded! Analyzing...');

      const analysisRes = await analysisAPI.analyze(resumeId);

      setResult({
        resume: uploadRes.data.resume,
        analysis: analysisRes.data.analysis,
        resumeId,
      });
      setAnalyzing(false);
      toast.success('Analysis complete!');
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed. Please try again.');
      setUploading(false);
      setAnalyzing(false);
      toast.error('Upload failed. Please try again.');
    }
  };

  const handleDownloadPDF = () => {
    if (result?.analysis) {
      generateAnalysisPDF(result.analysis, file?.name || 'Resume');
      toast.success('PDF report downloaded!');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  return (
    <div className="upload-page fade-in">
      <div className="upload-header">
        <h1>Upload Resume</h1>
        <p>Upload your resume in PDF format for AI-powered analysis</p>
      </div>

      <div className="upload-content">
        <div
          className={`upload-zone ${dragActive ? 'drag-active' : ''} ${file ? 'has-file' : ''}`}
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />

          {file ? (
            <div className="file-preview">
              <div className="file-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--primary-400)" strokeWidth="1.5">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                  <polyline points="14,2 14,8 20,8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10,9 9,9 8,9" />
                </svg>
              </div>
              <h3>{file.name}</h3>
              <p>{formatFileSize(file.size)}</p>
              <button
                className="change-file-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setFile(null);
                  setResult(null);
                }}
              >
                Change file
              </button>
            </div>
          ) : (
            <div className="upload-prompt">
              <div className="upload-icon">
                <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="var(--primary-400)" strokeWidth="1.5">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                  <polyline points="17,8 12,3 7,8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              </div>
              <h3>Drag & drop your resume here</h3>
              <p>or click to browse files</p>
              <span className="file-hint">PDF files only, max 10MB</span>
            </div>
          )}
        </div>

        {error && <div className="upload-error">{error}</div>}

        {file && !result && (
          <button
            className="analyze-btn"
            onClick={handleUpload}
            disabled={uploading || analyzing}
          >
            {uploading ? (
              <span className="btn-loading"><span className="spinner"></span> Uploading...</span>
            ) : analyzing ? (
              <span className="btn-loading"><span className="spinner"></span> Analyzing with AI...</span>
            ) : (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                Upload & Analyze
              </>
            )}
          </button>
        )}

        {result && (
          <div className="analysis-preview slide-up">
            <div className="preview-header">
              <h2>Analysis Complete!</h2>
              <div className="score-badge">
                <span className="score-value">{result.analysis.overallScore}</span>
                <span className="score-label">/100</span>
              </div>
            </div>

            <div className="preview-summary">
              <p>{result.analysis.summary}</p>
            </div>

            <div className="preview-highlights">
              <div className="highlight-card strengths">
                <h4>✨ Key Strengths</h4>
                <ul>
                  {result.analysis.strengths.slice(0, 3).map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
              <div className="highlight-card improvements">
                <h4>🎯 Top Suggestions</h4>
                <ul>
                  {result.analysis.suggestions.slice(0, 3).map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="preview-actions">
              <button
                className="view-dashboard-btn"
                onClick={() => navigate('/dashboard')}
              >
                View Full Dashboard →
              </button>
              <button
                className="download-pdf-btn"
                onClick={handleDownloadPDF}
              >
                📥 Download PDF Report
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Upload;
