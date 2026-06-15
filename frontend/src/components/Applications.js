import React, { useState, useEffect, useCallback, memo, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { applicationService, jobService } from '../services/api';
import {
  FaClock, FaBriefcase, FaDownload, FaUser, FaEnvelope,
  FaCalendarAlt, FaTimes, FaSearch, FaFilter, FaUsers,
  FaCheckCircle, FaTrophy, FaEye,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import ApplicationTimeline from './ApplicationTimeline';
import './Applications.css';

/* ─── Application Status Doughnut Chart (seeker only) ────────────────────── */
const STATUS_COLORS = {
  APPLIED:              '#2575fc',
  REVIEWED:             '#8b5cf6',
  SHORTLISTED:          '#10b981',
  INTERVIEW:            '#f59e0b',
  INTERVIEW_SCHEDULED:  '#f59e0b',
  HIRED:                '#059669',
  REJECTED:             '#ef4444',
  PENDING:              '#9ca3af',
};

const StatusTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="asi-tooltip">
      <span className="asi-tooltip__label">{payload[0].name}</span>
      <span className="asi-tooltip__val">{payload[0].value}</span>
    </div>
  );
};

const ApplicationStatusChart = ({ applications }) => {
  const data = useMemo(() => {
    const counts = {};
    applications.forEach(a => {
      const s = a.status || 'PENDING';
      counts[s] = (counts[s] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name: name.replace('_', ' '), rawStatus: name, value }))
      .sort((a, b) => b.value - a.value);
  }, [applications]);

  if (data.length === 0) return null;

  const total = applications.length;

  return (
    <div className="asi-card">
      <div className="asi-header">
        <span className="asi-header__icon">📊</span>
        <div>
          <h2 className="asi-header__title">Application Insights</h2>
          <p className="asi-header__sub">Your application status breakdown</p>
        </div>
      </div>

      <div className="asi-body">
        {/* Doughnut chart */}
        <div className="asi-chart-wrap">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
              >
                {data.map((entry, i) => (
                  <Cell
                    key={i}
                    fill={STATUS_COLORS[entry.rawStatus] || '#9ca3af'}
                    stroke="none"
                  />
                ))}
              </Pie>
              <Tooltip content={<StatusTooltip />} />
              <Legend
                iconType="circle"
                iconSize={9}
                wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }}
              />
            </PieChart>
          </ResponsiveContainer>

          {/* Centre label */}
          <div className="asi-centre">
            <span className="asi-centre__num">{total}</span>
            <span className="asi-centre__lbl">Total</span>
          </div>
        </div>

        {/* Stat pills */}
        <div className="asi-pills">
          {data.map((d, i) => (
            <div key={i} className="asi-pill">
              <span
                className="asi-pill__dot"
                style={{ background: STATUS_COLORS[d.rawStatus] || '#9ca3af' }}
              />
              <span className="asi-pill__name">{d.name}</span>
              <span className="asi-pill__count">{d.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ─── Constants ───────────────────────────────────────────────────────────── */

const STATUS_OPTIONS = [
  'APPLIED', 'REVIEWED', 'SHORTLISTED',
  'INTERVIEW_SCHEDULED', 'HIRED', 'REJECTED',
];

const STATUS_CLASS = {
  APPLIED: 'applied', REVIEWED: 'reviewed', SHORTLISTED: 'shortlisted',
  INTERVIEW_SCHEDULED: 'interview', HIRED: 'hired', REJECTED: 'rejected',
  PENDING: 'pending', INTERVIEW: 'interview',
};
const statusClass = (s) => STATUS_CLASS[s] || 'pending';

/* ─── Skills tag renderer ─────────────────────────────────────────────────── */
const SkillTags = ({ skills }) => {
  if (!skills) return null;
  const tags = skills.split(',').map(s => s.trim()).filter(Boolean);
  if (tags.length === 0) return null;
  return (
    <div className="ats-skills">
      {tags.slice(0, 6).map((skill, i) => (
        <span key={i} className="ats-skill-tag">{skill}</span>
      ))}
      {tags.length > 6 && (
        <span className="ats-skill-tag ats-skill-tag--more">+{tags.length - 6}</span>
      )}
    </div>
  );
};

/* ─── ATS Applicant Card (employer view) ──────────────────────────────────── */
const ATSCard = memo(({ app, onStatusChange, onScheduleInterview, updatingId }) => (
  <div className="ats-card">

    {/* ── Top: identity + status badge ── */}
    <div className="ats-card__top">
      <div className="ats-card__avatar">
        {(app.applicantName || 'A')[0].toUpperCase()}
      </div>
      <div className="ats-card__identity">
        <span className="ats-card__name">{app.applicantName || 'Applicant'}</span>
        <a href={`mailto:${app.applicantEmail}`} className="ats-card__email">
          <FaEnvelope /> {app.applicantEmail}
        </a>
      </div>
      <span className={`ats-status-badge ats-status-badge--${statusClass(app.status)}`}>
        {app.status?.replace('_', ' ')}
      </span>
    </div>

    {/* ── Job title + applied date ── */}
    <div className="ats-card__meta">
      <span><FaBriefcase /> {app.jobTitle || '—'}</span>
      {app.appliedDate && (
        <span><FaClock /> {new Date(app.appliedDate).toLocaleDateString()}</span>
      )}
    </div>

    {/* ── Skills ── */}
    {app.resumeSkills ? (
      <SkillTags skills={app.resumeSkills} />
    ) : (
      <p className="ats-no-skills">No skills extracted</p>
    )}

    {/* ── Interview details ── */}
    {app.status === 'INTERVIEW' && app.interviewDate && app.interviewTime && (
      <div className="ats-interview-info">
        <FaCalendarAlt />
        <span>
          {new Date(app.interviewDate).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric',
          })} at {app.interviewTime}
        </span>
      </div>
    )}

    {/* ── Actions ── */}
    <div className="ats-card__actions">
      {/* Status dropdown */}
      <select
        className={`ats-status-select ats-status-select--${statusClass(app.status)}`}
        value={app.status}
        disabled={updatingId === app.id}
        onChange={(e) => onStatusChange(app.id, e.target.value)}
        aria-label="Update application status"
      >
        {STATUS_OPTIONS.map((s) => (
          <option key={s} value={s}>{s.replace('_', ' ')}</option>
        ))}
      </select>

      {/* Resume download */}
      {(app.resumePath || app.resumeUrl) ? (
        <a
          href={applicationService.downloadResumeUrl(app.id)}
          target="_blank"
          rel="noopener noreferrer"
          className="ats-btn ats-btn--resume"
          title="Download Resume"
        >
          <FaDownload /> Resume
        </a>
      ) : (
        <span className="ats-no-resume">No resume</span>
      )}

      {/* Schedule interview */}
      {app.status !== 'REJECTED' && app.status !== 'HIRED' && (
        <button
          className="ats-btn ats-btn--schedule"
          onClick={() => onScheduleInterview(app)}
          title="Schedule Interview"
        >
          <FaCalendarAlt /> Interview
        </button>
      )}
    </div>
  </div>
));

/* ─── Seeker application card (unchanged) ────────────────────────────────── */
const SeekerCard = memo(({ app }) => (
  <div className="application-card">
    <div className="application-header">
      <div className="app-info">
        <h3><FaBriefcase /> {app.jobTitle}</h3>
        <p className="application-meta">{app.companyName}</p>
      </div>
      <div className="app-status-section">
        <span className={`status ${statusClass(app.status)}`}>
          {app.status?.replace('_', ' ')}
        </span>
      </div>
    </div>

    {app.status === 'INTERVIEW' && app.interviewDate && app.interviewTime && (
      <div className="interview-details">
        <FaCalendarAlt className="interview-icon" />
        <div className="interview-info">
          <strong>Interview Scheduled</strong>
          <p>
            {new Date(app.interviewDate).toLocaleDateString('en-US', {
              weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            })} at {app.interviewTime}
          </p>
        </div>
      </div>
    )}

    <ApplicationTimeline status={app.status} />

    {app.coverLetter && (
      <div className="cover-letter">
        <strong>Cover Letter</strong>
        <p>{app.coverLetter}</p>
      </div>
    )}

    {app.feedback && (
      <div className="feedback-section">
        <strong>Feedback</strong>
        <p>{app.feedback}</p>
      </div>
    )}

    <div className="application-footer">
      <span className="applied-date">
        <FaClock /> Applied {new Date(app.appliedDate).toLocaleDateString()}
      </span>
      <div className="footer-actions">
        {(app.resumePath || app.resumeUrl) && (
          <a
            href={applicationService.downloadResumeUrl(app.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm resume-download-btn"
          >
            <FaDownload /> Download Resume
          </a>
        )}
      </div>
    </div>
  </div>
));

/* ─── Main component ──────────────────────────────────────────────────────── */
function Applications() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [updatingId, setUpdatingId]     = useState(null);

  // Schedule modal
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedApp, setSelectedApp]             = useState(null);
  const [interviewDate, setInterviewDate]         = useState('');
  const [interviewTime, setInterviewTime]         = useState('');
  const [scheduling, setScheduling]               = useState(false);

  // ATS search + filter (employer only)
  const [search, setSearch]           = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterJob, setFilterJob]     = useState('');

  const isEmployerOrAdmin = user?.role === 'EMPLOYER' || user?.role === 'ADMIN';

  /* ── Fetch ── */
  useEffect(() => { if (user) fetchApplications(); }, [user]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && user) fetchApplications();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [user]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      if (user?.role === 'JOBSEEKER') {
        // Seeker: fetch own applications
        const res = await applicationService.getMyApplications();
        setApplications(res.data || []);
      } else {
        // Employer / Admin: fetch all jobs, then aggregate applicants across them
        const jobsRes = await jobService.getAllJobs(0, 500);
        const allJobs = jobsRes.data?.content || jobsRes.data || [];
        const myJobs  = user?.role === 'ADMIN'
          ? allJobs
          : allJobs.filter(j => j.postedBy === user?.userId);

        if (myJobs.length === 0) {
          setApplications([]);
          return;
        }

        // Fetch applicants for every job in parallel
        const results = await Promise.allSettled(
          myJobs.map(j => applicationService.getApplicationsByJob(j.id))
        );

        const all = results
          .filter(r => r.status === 'fulfilled')
          .flatMap(r => r.value.data || []);

        // Deduplicate by application id (safety net)
        const seen = new Set();
        const unique = all.filter(a => {
          if (seen.has(a.id)) return false;
          seen.add(a.id);
          return true;
        });

        // Sort newest first
        unique.sort((a, b) => new Date(b.appliedDate) - new Date(a.appliedDate));
        setApplications(unique);
      }
    } catch (err) {
      console.error('Error fetching applications:', err);
      toast.error('Failed to load applications.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Status update ── */
  const handleStatusChange = useCallback(async (appId, newStatus) => {
    setUpdatingId(appId);
    try {
      const updated = await applicationService.updateStatus(appId, newStatus);
      setApplications((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status: updated.data.status } : a))
      );
      toast.success(`Status updated to ${newStatus.replace('_', ' ')}`);
    } catch {
      toast.error('Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  }, []);

  /* ── Schedule interview ── */
  const handleScheduleInterview = (app) => {
    setSelectedApp(app);
    if (app.interviewDate) setInterviewDate(app.interviewDate);
    if (app.interviewTime) setInterviewTime(app.interviewTime);
    setShowScheduleModal(true);
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (!interviewDate || !interviewTime) {
      toast.error('Please select both date and time.');
      return;
    }
    setScheduling(true);
    try {
      await applicationService.scheduleInterview(selectedApp.id, interviewDate, interviewTime);
      setApplications((prev) =>
        prev.map((a) =>
          a.id === selectedApp.id
            ? { ...a, status: 'INTERVIEW', interviewDate, interviewTime }
            : a
        )
      );
      toast.success('Interview scheduled successfully!');
      closeScheduleModal();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to schedule interview.');
    } finally {
      setScheduling(false);
    }
  };

  const closeScheduleModal = () => {
    setShowScheduleModal(false);
    setSelectedApp(null);
    setInterviewDate('');
    setInterviewTime('');
  };

  /* ── ATS analytics (employer only) ── */
  const analytics = useMemo(() => ({
    total:       applications.length,
    shortlisted: applications.filter(a => a.status === 'SHORTLISTED').length,
    interviews:  applications.filter(a => a.status === 'INTERVIEW' || a.status === 'INTERVIEW_SCHEDULED').length,
    hired:       applications.filter(a => a.status === 'HIRED').length,
  }), [applications]);

  /* ── Unique job titles for filter dropdown ── */
  const jobTitles = useMemo(() =>
    [...new Set(applications.map(a => a.jobTitle).filter(Boolean))],
    [applications]
  );

  /* ── Filtered list (employer only) ── */
  const filtered = useMemo(() => {
    if (!isEmployerOrAdmin) return applications;
    const q = search.toLowerCase();
    return applications.filter(a => {
      const matchSearch = !q
        || (a.applicantName || '').toLowerCase().includes(q)
        || (a.applicantEmail || '').toLowerCase().includes(q)
        || (a.resumeSkills || '').toLowerCase().includes(q);
      const matchStatus = !filterStatus || a.status === filterStatus;
      const matchJob    = !filterJob    || a.jobTitle === filterJob;
      return matchSearch && matchStatus && matchJob;
    });
  }, [applications, search, filterStatus, filterJob, isEmployerOrAdmin]);

  /* ── Loading state ── */
  if (loading) {
    return (
      <div className={isEmployerOrAdmin ? 'ats-dashboard' : 'applications'}>
        <h1>{isEmployerOrAdmin ? 'Applicant Management' : 'My Applications'}</h1>
        <div className="apps-loading">Loading applications…</div>
      </div>
    );
  }

  /* ══════════════════════════════════════════
     SEEKER VIEW — unchanged
  ══════════════════════════════════════════ */
  if (!isEmployerOrAdmin) {
    return (
      <div className="applications">
        <h1>My Applications</h1>
        {applications.length === 0 ? (
          <div className="empty-state"><p>No applications found.</p></div>
        ) : (
          <>
            <ApplicationStatusChart applications={applications} />
            <div className="applications-list">
              {applications.map((app) => (
                <SeekerCard key={app.id} app={app} />
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  /* ══════════════════════════════════════════
     EMPLOYER / ADMIN — ATS DASHBOARD
  ══════════════════════════════════════════ */
  return (
    <div className="ats-dashboard">

      {/* ── Page header ── */}
      <div className="ats-header">
        <div>
          <h1 className="ats-title">Applicant Management</h1>
          <p className="ats-subtitle">Review, filter and manage all candidates</p>
        </div>
      </div>

      {/* ── Analytics cards ── */}
      <div className="ats-analytics">
        <div className="ats-stat-card">
          <div className="ats-stat-icon ats-stat-icon--blue"><FaUsers /></div>
          <div>
            <div className="ats-stat-val">{analytics.total}</div>
            <div className="ats-stat-label">Total Applicants</div>
          </div>
        </div>
        <div className="ats-stat-card">
          <div className="ats-stat-icon ats-stat-icon--purple"><FaEye /></div>
          <div>
            <div className="ats-stat-val">{analytics.shortlisted}</div>
            <div className="ats-stat-label">Shortlisted</div>
          </div>
        </div>
        <div className="ats-stat-card">
          <div className="ats-stat-icon ats-stat-icon--amber"><FaCalendarAlt /></div>
          <div>
            <div className="ats-stat-val">{analytics.interviews}</div>
            <div className="ats-stat-label">Interviews</div>
          </div>
        </div>
        <div className="ats-stat-card">
          <div className="ats-stat-icon ats-stat-icon--green"><FaTrophy /></div>
          <div>
            <div className="ats-stat-val">{analytics.hired}</div>
            <div className="ats-stat-label">Hired</div>
          </div>
        </div>
      </div>

      {/* ── Search + filters ── */}
      <div className="ats-controls">
        <div className="ats-search-wrap">
          <FaSearch className="ats-search-icon" />
          <input
            type="text"
            className="ats-search"
            placeholder="Search by name, email or skill…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="ats-filters">
          <div className="ats-filter-wrap">
            <FaFilter className="ats-filter-icon" />
            <select
              className="ats-filter-select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </select>
          </div>

          <select
            className="ats-filter-select"
            value={filterJob}
            onChange={(e) => setFilterJob(e.target.value)}
          >
            <option value="">All Jobs</option>
            {jobTitles.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Results count ── */}
      {(search || filterStatus || filterJob) && (
        <p className="ats-results-count">
          Showing {filtered.length} of {applications.length} applicants
          {(search || filterStatus || filterJob) && (
            <button
              className="ats-clear-filters"
              onClick={() => { setSearch(''); setFilterStatus(''); setFilterJob(''); }}
            >
              Clear filters
            </button>
          )}
        </p>
      )}

      {/* ── Applicant grid ── */}
      {filtered.length === 0 ? (
        <div className="ats-empty">
          <div className="ats-empty-icon">👥</div>
          <h3>No applicants found</h3>
          <p>{applications.length === 0
            ? 'No applications received yet.'
            : 'Try adjusting your search or filters.'}</p>
        </div>
      ) : (
        <div className="ats-grid">
          {filtered.map((app) => (
            <ATSCard
              key={app.id}
              app={app}
              onStatusChange={handleStatusChange}
              onScheduleInterview={handleScheduleInterview}
              updatingId={updatingId}
            />
          ))}
        </div>
      )}

      {/* ── Schedule Interview Modal ── */}
      {showScheduleModal && selectedApp && (
        <div className="modal-overlay" onClick={closeScheduleModal}>
          <div className="modal-box schedule-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3><FaCalendarAlt /> Schedule Interview</h3>
              <button className="modal-close" onClick={closeScheduleModal} disabled={scheduling}>
                <FaTimes />
              </button>
            </div>

            <div className="modal-body">
              <p className="modal-subtitle">
                Scheduling interview for <strong>{selectedApp.applicantName}</strong>
                <br />
                Position: <strong>{selectedApp.jobTitle}</strong>
              </p>

              <form onSubmit={handleScheduleSubmit} className="schedule-form">
                <div className="form-group">
                  <label htmlFor="interview-date">Interview Date *</label>
                  <input
                    id="interview-date"
                    type="date"
                    value={interviewDate}
                    onChange={(e) => setInterviewDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    required
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="interview-time">Interview Time *</label>
                  <input
                    id="interview-time"
                    type="time"
                    value={interviewTime}
                    onChange={(e) => setInterviewTime(e.target.value)}
                    required
                    className="form-input"
                  />
                </div>

                <div className="modal-actions">
                  <button type="submit" className="btn btn-primary" disabled={scheduling}>
                    {scheduling ? 'Scheduling...' : 'Schedule Interview'}
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={closeScheduleModal} disabled={scheduling}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Applications;
