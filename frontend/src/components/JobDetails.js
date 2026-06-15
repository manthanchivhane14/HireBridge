import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jobService, applicationService, profileService } from '../services/api';
import {
  FaMapMarkerAlt, FaBriefcase, FaDollarSign, FaClock, FaBuilding,
  FaUpload, FaFilePdf, FaCheckCircle, FaStar, FaCalendarAlt,
  FaTimesCircle, FaTrophy, FaChartBar, FaLightbulb,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import axios from 'axios';
import './JobDetails.css';

const API_BASE = 'http://localhost:8080/api';
function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const isJobseeker = isAuthenticated && user?.role === 'JOBSEEKER';

  const [job, setJob]                 = useState(null);
  const [showModal, setShowModal]     = useState(false);
  const [resumeFile, setResumeFile]   = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting]   = useState(false);
  const [isApplied, setIsApplied]     = useState(false);
  const [applicationStatus, setApplicationStatus] = useState(null);
  const [userSkills, setUserSkills]       = useState([]);  // for skill gap analysis
  const [profileCompletion, setProfileCompletion] = useState(null); // null = loading

  const fileInputRef = useRef();

  useEffect(() => {
    fetchJobDetails();
    if (isJobseeker) {
      checkIfApplied();
      fetchUserSkills();
    }
  }, [id, isAuthenticated, user]);

  const fetchUserSkills = async () => {
    try {
      const res = await profileService.getProfile();
      const skills = res.data?.profile?.skills || '';
      setUserSkills(
        skills.split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
      );
      // Capture completion from the same response — no extra API call
      setProfileCompletion(res.data?.profileCompletion ?? 0);
    } catch {
      // silent — skill gap section simply won't render
      setProfileCompletion(0);
    }
  };

  const fetchJobDetails = async () => {
    try {
      const res = await jobService.getJobById(id);
      setJob(res.data);
    } catch (err) {
      console.error('Error fetching job details:', err);
    }
  };

  const checkIfApplied = async () => {
    try {
      const res = await applicationService.getMyApplications();
      const applications = res.data || [];
      // Check if user has already applied to this job
      const application = applications.find(app => {
        const appJobId = app.job?.id || app.job?.jobId || app.jobId;
        return appJobId === parseInt(id);
      });
      
      if (application) {
        setIsApplied(true);
        setApplicationStatus(application.status || 'APPLIED');
      }
    } catch (err) {
      console.warn('Could not check application status:', err);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      toast.error('Only PDF files are accepted.');
      fileInputRef.current.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must not exceed 10MB.');
      fileInputRef.current.value = '';
      return;
    }
    setResumeFile(file);
  };

  const handleApplyClick = () => {
    if (!isAuthenticated) {
      toast.error('Please login to apply');
      navigate('/login');
      return;
    }
    if (isApplied) {
      toast.info('You have already applied to this job');
      return;
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!resumeFile) {
      toast.error('Please upload your resume (PDF) to apply.');
      return;
    }

    const token    = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('resume', resumeFile);
    if (coverLetter.trim()) formData.append('coverLetter', coverLetter.trim());

    setSubmitting(true);
    try {
      await axios.post(`${API_BASE}/applications/apply/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success('Application submitted successfully! 🎉');

      // Update local state immediately so the button reflects the new status
      setIsApplied(true);
      setApplicationStatus('APPLIED');

      // Re-fetch from server to get the real application record (with id, appliedDate, etc.)
      // This also ensures Applications.js has fresh data when the user navigates there
      checkIfApplied();

      closeModal();
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Failed to submit application.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const closeModal = () => {
    if (submitting) return;
    setShowModal(false);
    setResumeFile(null);
    setCoverLetter('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const getTimeAgo = (date) => {
    const days = Math.floor((new Date() - new Date(date)) / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    return `${days} days ago`;
  };

  // ── Skill gap analysis (computed, no extra state needed) ──────────────────
  const skillGap = useMemo(() => {
    if (!job?.skills || !isJobseeker) return null;
    const jobSkills = job.skills
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    if (jobSkills.length === 0) return null;

    const matched = jobSkills.filter(s => userSkills.includes(s.toLowerCase()));
    const missing = jobSkills.filter(s => !userSkills.includes(s.toLowerCase()));
    return { matched, missing, total: jobSkills.length };
  }, [job, userSkills, isJobseeker]);

  if (!job) return <div className="loading">Loading...</div>;

  return (
    <div className="job-details">
      <button onClick={() => navigate('/')} className="btn back-btn">← Back to Jobs</button>

      <div className="job-header">
        <div className="job-title-section">
          <h1>{job.title}</h1>
          <h2><FaBuilding /> {job.company?.name || 'Company'}</h2>
        </div>
        <div className="job-posted">
          <FaClock /> Posted {getTimeAgo(job.postedDate)}
        </div>
      </div>

      <div className="job-info">
        <div className="info-item">
          <span className="label"><FaMapMarkerAlt /> Location:</span>
          <span>{job.location}</span>
        </div>
        <div className="info-item">
          <span className="label"><FaBriefcase /> Type:</span>
          <span>{job.type}</span>
        </div>
        {job.workMode && (
          <div className="info-item">
            <span className="label">🏠 Work Mode:</span>
            <span>{job.workMode}</span>
          </div>
        )}
        <div className="info-item">
          <span className="label"><FaDollarSign /> Salary:</span>
          <span>{job.minSalary} - {job.maxSalary}</span>
        </div>
        <div className="info-item">
          <span className="label">📊 Experience:</span>
          <span>{job.experienceMin} - {job.experienceMax} years</span>
        </div>
        {job.openings && (
          <div className="info-item">
            <span className="label">👥 Openings:</span>
            <span>{job.openings}</span>
          </div>
        )}
      </div>

      {job.skills && (
        <div className="job-section">
          <h3>Required Skills</h3>
          <div className="skills-list">
            {job.skills.split(',').map((skill, idx) => (
              <span key={idx} className="skill-badge">{skill.trim()}</span>
            ))}
          </div>
        </div>
      )}

      {/* ── Skill Gap Analysis (jobseekers only) ── */}
      {skillGap && (
        <div className="skill-gap-section">
          <div className="skill-gap-header">
            <span className="skill-gap-icon"><FaChartBar /></span>
            <div>
              <h3 className="skill-gap-title">Skill Match Analysis</h3>
              <p className="skill-gap-subtitle">
                Based on your profile skills vs. this job's requirements
              </p>
            </div>
            {/* Score pill */}
            <span className={`skill-gap-score ${skillGap.matched.length === skillGap.total ? 'score--full' : skillGap.matched.length === 0 ? 'score--none' : 'score--partial'}`}>
              {skillGap.matched.length}/{skillGap.total} matched
            </span>
          </div>

          {/* Progress bar */}
          <div className="skill-gap-bar-wrap" aria-label={`${skillGap.matched.length} of ${skillGap.total} skills matched`}>
            <div
              className="skill-gap-bar-fill"
              style={{ width: `${Math.round((skillGap.matched.length / skillGap.total) * 100)}%` }}
            />
          </div>

          <div className="skill-gap-body">
            {/* Matched */}
            {skillGap.matched.length > 0 && (
              <div className="skill-gap-group">
                <p className="skill-gap-group-label skill-gap-group-label--matched">
                  <FaCheckCircle /> Matched Skills
                </p>
                <div className="skill-gap-tags">
                  {skillGap.matched.map((s, i) => (
                    <span key={i} className="sg-tag sg-tag--matched">{s}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Missing */}
            {skillGap.missing.length > 0 && (
              <div className="skill-gap-group">
                <p className="skill-gap-group-label skill-gap-group-label--missing">
                  <FaTimesCircle /> Missing Skills
                </p>
                <div className="skill-gap-tags">
                  {skillGap.missing.map((s, i) => (
                    <span key={i} className="sg-tag sg-tag--missing">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Tip */}
          {skillGap.missing.length > 0 && (
            <div className="skill-gap-tip">
              <FaLightbulb className="skill-gap-tip-icon" />
              <span>
                Improve <strong>{skillGap.missing.slice(0, 2).join(', ')}{skillGap.missing.length > 2 ? ` +${skillGap.missing.length - 2} more` : ''}</strong> to increase your chances.
              </span>
            </div>
          )}

          {skillGap.missing.length === 0 && (
            <div className="skill-gap-tip skill-gap-tip--success">
              <FaCheckCircle className="skill-gap-tip-icon" />
              <span>You match all required skills — great fit for this role!</span>
            </div>
          )}
        </div>
      )}

      <div className="job-section">
        <h3>Job Description</h3>
        <p>{job.description}</p>
      </div>

      {job.requirements && (
        <div className="job-section">
          <h3>Requirements</h3>
          <p>{job.requirements}</p>
        </div>
      )}

      {job.responsibilities && (
        <div className="job-section">
          <h3>Responsibilities</h3>
          <p>{job.responsibilities}</p>
        </div>
      )}

      {job.education && (
        <div className="job-section">
          <h3>Education</h3>
          <p>{job.education}</p>
        </div>
      )}

      {/* ── Role-based action button ── */}
      {isJobseeker && (
        <>
          {/* Profile incomplete — block apply */}
          {profileCompletion !== null && profileCompletion < 100 && !isApplied && (
            <div className="profile-incomplete-banner">
              <span className="profile-incomplete-icon">⚠️</span>
              <div className="profile-incomplete-text">
                <strong>Complete your profile to apply for jobs.</strong>
                <span>Your profile is {profileCompletion}% complete.</span>
              </div>
              <button
                className="btn profile-incomplete-go-btn"
                onClick={() => navigate('/profile')}
              >
                Go to Profile
              </button>
            </div>
          )}

          <button
            onClick={profileCompletion === 100 ? handleApplyClick : () => navigate('/profile')}
            className={`btn ${
              isApplied && applicationStatus
                ? `btn-applied status-badge--${applicationStatus.toLowerCase()}`
                : isApplied
                ? 'btn-applied'
                : profileCompletion !== null && profileCompletion < 100
                ? 'btn-profile-incomplete'
                : 'btn-success'
            } apply-btn`}
            disabled={isApplied}
            title={
              isApplied && applicationStatus
                ? `Application status: ${applicationStatus}`
                : profileCompletion !== null && profileCompletion < 100
                ? `Profile ${profileCompletion}% complete — finish your profile to apply`
                : ''
            }
          >
            {isApplied && applicationStatus ? (
              <>
                {applicationStatus === 'APPLIED'     && <FaCheckCircle />}
                {applicationStatus === 'SHORTLISTED' && <FaStar />}
                {applicationStatus === 'INTERVIEW'   && <FaCalendarAlt />}
                {applicationStatus === 'REJECTED'    && <FaTimesCircle />}
                {applicationStatus === 'HIRED'       && <FaTrophy />}
                {' '}Status: {applicationStatus}
              </>
            ) : isApplied ? (
              <><FaCheckCircle /> Already Applied</>
            ) : profileCompletion !== null && profileCompletion < 100 ? (
              <>⚠ Complete Profile to Apply ({profileCompletion}%)</>
            ) : (
              'Apply Now'
            )}
          </button>
        </>
      )}

      {!isAuthenticated && (
        <button onClick={() => navigate('/login')} className="btn btn-success apply-btn">
          Login to Apply
        </button>
      )}

      {isAuthenticated && !isJobseeker && (
        <button onClick={() => navigate('/applications')} className="btn btn-secondary apply-btn">
          <FaBriefcase /> View Applicants
        </button>
      )}

      {/* ── Apply Modal ── */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Apply for {job.title}</h3>
              <button className="modal-close" onClick={closeModal} disabled={submitting}>✕</button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Resume (PDF) <span className="required">*</span></label>
                <div
                  className={`file-drop-zone ${resumeFile ? 'has-file' : ''}`}
                  onClick={() => fileInputRef.current.click()}
                >
                  {resumeFile ? (
                    <div className="file-selected">
                      <FaFilePdf className="pdf-icon" />
                      <span>{resumeFile.name}</span>
                      <small>{(resumeFile.size / 1024).toFixed(1)} KB</small>
                    </div>
                  ) : (
                    <div className="file-placeholder">
                      <FaUpload />
                      <span>Click to upload PDF</span>
                      <small>Max 10MB</small>
                    </div>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
              </div>

              <div className="form-group">
                <label>Cover Letter <span className="optional">(optional)</span></label>
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Tell us why you're a great fit for this role..."
                  rows="5"
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-success" disabled={submitting}>
                  {submitting ? (
                    <><span className="apply-spinner" aria-hidden="true" /> Submitting…</>
                  ) : (
                    'Submit Application'
                  )}
                </button>
                <button type="button" className="btn" onClick={closeModal} disabled={submitting}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default JobDetails;
