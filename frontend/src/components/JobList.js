import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jobService, savedJobService, applicationService, profileService } from '../services/api';
import {
  FaMapMarkerAlt, FaBriefcase, FaDollarSign,
  FaHeart, FaRegHeart, FaClock, FaStar, FaRobot, FaCheckCircle,
  FaCalendarAlt, FaTimesCircle, FaTrophy,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import JobMarketInsights from './JobMarketInsights';
import './JobList.css';
function JobList() {
  const { user, isAuthenticated } = useAuth();

  const [tab, setTab]                 = useState('all');
  const [jobs, setJobs]               = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [savedJobIds, setSavedJobIds] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [recoLoading, setRecoLoading] = useState(false);
  const [searchTerm, setSearchTerm]   = useState('');
  const [filters, setFilters]         = useState({ type: '', workMode: '' });
  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const [applicationStatusMap, setApplicationStatusMap] = useState({});
  const [profileCompletion, setProfileCompletion] = useState(null); // null = not yet loaded

  const isJobseeker = isAuthenticated && user?.role === 'JOBSEEKER';
  const navigate = useNavigate();

  useEffect(() => {
    fetchJobs();
    if (isJobseeker) {
      fetchSavedJobs();
      fetchAppliedJobs();
      fetchProfileCompletion();
    }
  }, [isAuthenticated, user]);

  const fetchProfileCompletion = async () => {
    try {
      const res = await profileService.getProfile();
      setProfileCompletion(res.data?.profileCompletion ?? 0);
    } catch {
      setProfileCompletion(0);
    }
  };

  const fetchJobs = async () => {
    try {
      const res  = await jobService.getAllJobs();
      const data = res.data?.content || res.data || [];
      setJobs(data.filter((j) => j.status === 'ACTIVE'));
    } catch {
      console.error('Error fetching jobs');
    } finally {
      setLoading(false);
    }
  };

  const fetchSavedJobs = async () => {
    try {
      const res = await savedJobService.getSavedJobs();
      setSavedJobIds(res.data.map((s) => s.job?.id).filter(Boolean));
    } catch { /* silent */ }
  };

  const fetchAppliedJobs = async () => {
    try {
      const res = await applicationService.getMyApplications();
      const applications = res.data || [];
      
      // Extract job IDs from applications
      const jobIds = applications.map(app => {
        // Handle different response structures
        return app.job?.id || app.job?.jobId || app.jobId;
      }).filter(Boolean);
      setAppliedJobIds(jobIds);
      
      // Create status map: { jobId: status }
      const statusMap = {};
      applications.forEach(app => {
        const jobId = app.job?.id || app.job?.jobId || app.jobId;
        if (jobId) {
          statusMap[jobId] = app.status || 'APPLIED';
        }
      });
      setApplicationStatusMap(statusMap);
    } catch (err) {
      console.warn('Could not load applied jobs:', err);
    }
  };

  const fetchRecommended = useCallback(async () => {
    if (!isJobseeker) {
      toast.info('Login as a Job Seeker to see recommendations.');
      return;
    }
    setRecoLoading(true);
    setTab('recommended');
    try {
      const res = await jobService.getRecommendations();
      setRecommended(res.data || []);
      if ((res.data || []).length === 0)
        toast.info('No recommendations yet — upload your resume or add skills to your profile.');
    } catch {
      toast.error('Failed to load recommendations.');
    } finally {
      setRecoLoading(false);
    }
  }, [isJobseeker]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) { fetchJobs(); return; }
    try {
      const res  = await jobService.searchJobs(searchTerm);
      const data = res.data?.content || res.data || [];
      setJobs(data.filter((j) => j.status === 'ACTIVE'));
      setTab('all');
    } catch {
      console.error('Search error');
    }
  };

  const handleSaveJob = async (jobId) => {
    if (!isAuthenticated) { toast.error('Please login to save jobs'); return; }
    try {
      if (savedJobIds.includes(jobId)) {
        await savedJobService.unsaveJob(user.userId, jobId);
        setSavedJobIds((prev) => prev.filter((id) => id !== jobId));
        toast.success('Job removed from saved');
      } else {
        await savedJobService.saveJob({ user: { id: user.userId }, job: { id: jobId } });
        setSavedJobIds((prev) => [...prev, jobId]);
        toast.success('Job saved!');
      }
    } catch {
      toast.error('Failed to save job');
    }
  };

  const getTimeAgo = (date) => {
    const days = Math.floor((new Date() - new Date(date)) / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    return `${days} days ago`;
  };

  const visibleJobs = tab === 'recommended'
    ? recommended
    : jobs
        .filter((j) => !filters.type     || j.type     === filters.type)
        .filter((j) => !filters.workMode || j.workMode === filters.workMode);

  if (loading) return <div className="loading">Loading jobs...</div>;

  return (
    <div className="job-list">
      <div className="job-list-header">
        <h1>Find Your Dream Job</h1>
        <p className="subtitle">HireBridge — {jobs.length} jobs available</p>
      </div>

      {/* Search */}
      <div className="search-section">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Job title, keywords, or company..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>

        <div className="filters">
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
          >
            <option value="">All Job Types</option>
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Contract">Contract</option>
            <option value="Internship">Internship</option>
          </select>
          <select
            value={filters.workMode}
            onChange={(e) => setFilters({ ...filters, workMode: e.target.value })}
          >
            <option value="">All Work Modes</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="job-tabs">
        <button
          className={`tab-btn ${tab === 'all' ? 'active' : ''}`}
          onClick={() => setTab('all')}
        >
          All Jobs
        </button>
        <button
          className={`tab-btn reco-tab ${tab === 'recommended' ? 'active' : ''}`}
          onClick={fetchRecommended}
        >
          <FaRobot /> AI Recommended
          {isJobseeker && <span className="reco-badge">For You</span>}
        </button>
      </div>

      {/* Recommended header */}
      {tab === 'recommended' && (
        <div className="reco-header">
          <FaStar className="reco-star" />
          <span>Jobs matched to your skills — sorted by best match</span>
        </div>
      )}

      {/* Profile incomplete banner — jobseekers only */}
      {isJobseeker && profileCompletion !== null && profileCompletion < 100 && (
        <div className="profile-incomplete-banner">
          <span className="profile-incomplete-icon">⚠️</span>
          <div className="profile-incomplete-text">
            <strong>Your profile is {profileCompletion}% complete.</strong>
            <span>Complete your profile to unlock job applications.</span>
          </div>
          <button
            className="btn profile-incomplete-go-btn"
            onClick={() => navigate('/profile')}
          >
            Complete Profile
          </button>
        </div>
      )}

      {/* ── Job Market Insights (seekers only, all-jobs tab) ── */}
      {isJobseeker && tab === 'all' && jobs.length > 0 && (
        <JobMarketInsights jobs={jobs} />
      )}

      {/* Job grid */}
      {recoLoading ? (
        <div className="loading">Finding best matches...</div>
      ) : (
        <div className="jobs-grid">
          {visibleJobs.length === 0 ? (
            <div className="empty-state">
              {tab === 'recommended' ? (
                <p>
                  No matches found.{' '}
                  <Link to="/upload-resume">Upload your resume</Link> or add skills in your{' '}
                  <Link to="/profile">profile</Link>.
                </p>
              ) : (
                <p>No jobs found. Try adjusting your search.</p>
              )}
            </div>
          ) : (
            visibleJobs.map((job) => {
              const jobId = job.jobId ?? job.id;
              const isReco = tab === 'recommended';
              const isApplied = appliedJobIds.includes(jobId);
              const applicationStatus = applicationStatusMap[jobId];

              return (
                <div key={jobId} className={`job-card ${isReco ? 'reco-card' : ''}`}>

                  {/* AI recommended badges */}
                  {isReco && job.matchScore > 0 && (
                    <div className="match-badge">
                      <FaStar /> {job.matchScore} skill{job.matchScore !== 1 ? 's' : ''} matched
                    </div>
                  )}
                  {isReco && (
                    <div className="reco-for-you">
                      <FaRobot /> Recommended for you
                    </div>
                  )}

                  {/* Save button */}
                  {isJobseeker && (
                    <button className="save-btn" onClick={() => handleSaveJob(jobId)}>
                      {savedJobIds.includes(jobId)
                        ? <FaHeart color="#e74c3c" />
                        : <FaRegHeart />}
                    </button>
                  )}

                  <div className="job-header">
                    <h3>{job.title}</h3>
                    <p className="company">{job.companyName || 'Company'}</p>
                  </div>

                  <div className="job-meta">
                    {job.location && <span><FaMapMarkerAlt /> {job.location}</span>}
                    {job.type     && <span><FaBriefcase />    {job.type}</span>}
                    {job.workMode && <span>🏠 {job.workMode}</span>}
                  </div>

                  {(job.minSalary || job.maxSalary) && (
                    <p className="salary">
                      <FaDollarSign /> {job.minSalary} - {job.maxSalary}
                    </p>
                  )}

                  {job.skills && (
                    <div className="skills">
                      {job.skills.split(',').slice(0, 3).map((s, i) => (
                        <span key={i} className="skill-tag">{s.trim()}</span>
                      ))}
                    </div>
                  )}

                  <div className="job-footer">
                    {job.postedDate && (
                      <span className="posted-time">
                        <FaClock /> {getTimeAgo(job.postedDate)}
                      </span>
                    )}
                    {/* Jobseeker: status badge (links to details) or View Details */}
                    {isJobseeker && (
                      applicationStatus ? (
                        <Link
                          to={`/job/${jobId}`}
                          className={`job-card-action status-badge status-badge--${applicationStatus.toLowerCase()}`}
                          title={`Application status: ${applicationStatus}`}
                        >
                          {applicationStatus === 'APPLIED'     && <FaCheckCircle />}
                          {applicationStatus === 'SHORTLISTED' && <FaStar />}
                          {applicationStatus === 'INTERVIEW'   && <FaCalendarAlt />}
                          {applicationStatus === 'REJECTED'    && <FaTimesCircle />}
                          {applicationStatus === 'HIRED'       && <FaTrophy />}
                          {' '}{applicationStatus}
                        </Link>
                      ) : (
                        <Link to={`/job/${jobId}`} className="btn btn-primary job-card-action">
                          View Details
                        </Link>
                      )
                    )}
                    {/* Employer / Admin: View Details only (no apply) */}
                    {!isJobseeker && (
                      <Link to={`/job/${jobId}`} className="btn btn-primary job-card-action">
                        View Details
                      </Link>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

export default JobList;
