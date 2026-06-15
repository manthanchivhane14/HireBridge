import React, { useState } from 'react';
import { resumeService } from '../services/api';
import './ResumeUpload.css';

function ResumeUpload() {
  const [file,       setFile]       = useState(null);
  const [status,     setStatus]     = useState(null); // { type: 'success'|'error', message }
  const [uploading,  setUploading]  = useState(false);
  const [dragOver,   setDragOver]   = useState(false);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    validateAndSet(selected);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    validateAndSet(dropped);
  };

  const validateAndSet = (selected) => {
    setStatus(null);
    if (!selected) return;
    if (selected.type !== 'application/pdf') {
      setStatus({ type: 'error', message: 'Only PDF files are accepted.' });
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setStatus({ type: 'error', message: 'File size must not exceed 10 MB.' });
      return;
    }
    setFile(selected);
  };

  const handleUpload = async () => {
    if (!file) {
      setStatus({ type: 'error', message: 'Please select a PDF file first.' });
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    setStatus(null);

    try {
      await resumeService.upload(formData);
      setStatus({ type: 'success', message: 'Resume uploaded successfully! Your profile has been updated.' });
      setFile(null);
      // Reset file input
      document.getElementById('resume-input').value = '';
    } catch (err) {
      const msg = err.response?.data?.error || 'Upload failed. Please try again.';
      setStatus({ type: 'error', message: msg });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="resume-upload-page">
      <div className="resume-upload-card">
        <div className="resume-upload-header">
          <span className="resume-icon">📄</span>
          <h2>Upload Resume</h2>
          <p>Upload your latest resume to apply for jobs and get AI-powered recommendations.</p>
        </div>

        {/* Drag & Drop Zone */}
        <div
          className={`drop-zone ${dragOver ? 'drag-over' : ''} ${file ? 'has-file' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => document.getElementById('resume-input').click()}
        >
          {file ? (
            <div className="file-preview">
              <span className="file-icon">📎</span>
              <span className="file-name">{file.name}</span>
              <span className="file-size">({(file.size / 1024).toFixed(1)} KB)</span>
            </div>
          ) : (
            <div className="drop-hint">
              <span className="upload-icon">☁️</span>
              <p>Drag &amp; drop your PDF here</p>
              <p className="drop-sub">or click to browse</p>
            </div>
          )}
        </div>

        {/* Hidden file input */}
        <input
          id="resume-input"
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />

        {/* Constraints info */}
        <ul className="upload-constraints">
          <li>✅ PDF format only</li>
          <li>✅ Maximum size: 10 MB</li>
          <li>✅ Skills are auto-extracted for job recommendations</li>
        </ul>

        {/* Status message */}
        {status && (
          <div className={`upload-status ${status.type}`}>
            {status.type === 'success' ? '✅' : '❌'} {status.message}
          </div>
        )}

        {/* Upload button */}
        <button
          className="upload-btn"
          onClick={handleUpload}
          disabled={uploading || !file}
        >
          {uploading ? (
            <><span className="spinner" /> Uploading...</>
          ) : (
            '⬆ Upload Resume'
          )}
        </button>
      </div>
    </div>
  );
}

export default ResumeUpload;
