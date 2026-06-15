import React, { useState, useEffect, useCallback, memo, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { jobService, applicationService } from '../services/api';
import { Link } from 'react-router-dom';
import {
  FaBriefcase, FaUsers, FaEye, FaDownload,
  FaTimes, FaMapMarkerAlt, FaCalendarAlt,
  FaBookmark, FaClipboardList,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import './Dashboard.css';

/* ─── Status helpers ──────────────────────────────────────────────────────── */
const STATUS_OPTIONS = [
  'APPLIED', 'REVIEWED', 'SHORTLISTED',
  'INTERVIEW_SCHEDULED', 'HIRED', 'REJECTED',
];
const STATUS_CLASS = {
  APPLIED: 'applied', REVIEWED: 'reviewed', SHORTLISTED: 'shortlisted',
  INTERVIEW_SCHEDULED: 'interview', HIRED: 'hired', REJECTED: 'rejected',
};
const statusClass = (s) => STATUS_CLASS[s] || 'pending';

/* ─── Hiring Pipeline Donut (Recharts) ───────────────────────────────────── */
const PIPELINE_COLORS = {
  APPLIED:              '#2575fc',
  REVIEWED:             '#8b5cf6',
  SHORTLISTED:          '#10b981',
  INTERVIEW:            '#f59e0b',
  INTERVIEW_SCHEDULED:  '#f59e0b',
  HIRED:                '#059669',
  REJECTED:             '#ef4444',
};

const PipelineTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="hp-tooltip">
      <span className="hp-tooltip__label">{payload[0].name}</span>
      <span className="hp-tooltip__val">{payload[0].value} applicants</span>
    </div>
  );
};

const HiringPipelineDonut = ({ applications }) => {
  const data = useMemo(() => {
    const counts = {};
    applications.forEach(a => {
      const s = a.status || 'APPLIED';
      counts[s] = (counts[s] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([rawStatus, value]) => ({
        name: rawStatus.replace('_', ' '),
        rawStatus,
        value,
      }))
      .sort((a, b) => b.value - a.value);
  }, [applications]);

  const total = applications.length;

  /* Conversion rate: Applied → Hired */
  const conversionRate = useMemo(() => {
    const applied = applications.length;
    const hired   = applications.filter(a => a.status === 'HIRED').length;
    if (applied === 0) return 0;
    return ((hired / applied) * 100).toFixed(1);
  }, [applications]);

  if (data.length === 0) {
    return (
      <div className="hp-empty">No applicant data yet.</div>
    );
  }

  return (
    <div className="hp-donut-wrap">
      <div className="hp-chart-container">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={88}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((entry, i) => (
                <Cell
                  key={i}
                  fill={PIPELINE_COLORS[entry.rawStatus] || '#9ca3af'}
                  stroke="none"
                />
              ))}
            </Pie>
            <Tooltip content={<PipelineTooltip />} />
            <Legend
              iconType="circle"
              iconSize={9}
              wrapperStyle={{ fontSize: '11px', paddingTop: '4px' }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Centre total */}
        <div className="hp-centre">
          <span className="hp-centre__num">{total}</span>
          <span className="hp-centre__lbl">Total</span>
        </div>
      </div>

      {/* Stat pills */}
      <div className="hp-pills">
        {data.map((d, i) => (
          <div key={i} className="hp-pill">
            <span
              className="hp-pill__dot"
              style={{ background: PIPELINE_COLORS[d.rawStatus] || '#9ca3af' }}
            />
            <span className="hp-pill__name">{d.name}</span>
            <span className="hp-pill__count">{d.value}</span>
          </div>
        ))}
      </div>

      {/* Conversion rate strip */}
      <div className="hp-conversion">
        📈 Conversion rate Applied → Hired is{' '}
        <span className="hp-conversion__rate">{conversionRate}%</span>
      </div>
    </div>
  );
};

/* ─── Pure-CSS bar chart (no library) ────────────────────────────────────── */
const HiringPipelineChart = ({ applications }) => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const data = useMemo(() => {
    const buckets = days.map(d => ({ day: d, applied: 0, interviewed: 0, hired: 0 }));
    applications.forEach(app => {
      if (!app.appliedDate) return;
      const dow = new Date(app.appliedDate).getDay();
      buckets[dow].applied++;
      if (app.status === 'INTERVIEW' || app.status === 'INTERVIEW_SCHEDULED') buckets[dow].interviewed++;
      if (app.status === 'HIRED') buckets[dow].hired++;
    });
    return buckets;
  }, [applications]);

  const maxVal = Math.max(...data.flatMap(d => [d.applied, d.interviewed, d.hired]), 1);

  return (
    <div className="gratter-chart-wrap">
      <div className="gratter-bar-chart">
        {data.map((d, i) => (
          <div key={i} className="gratter-bar-group">
            <div className="gratter-bars">
              <div
                className="gratter-bar gratter-bar--applied"
                style={{ height: `${(d.applied / maxVal) * 100}%` }}
                title={`Applied: ${d.applied}`}
              />
              <div
                className="gratter-bar gratter-bar--interviewed"
                style={{ height: `${(d.interviewed / maxVal) * 100}%` }}
                title={`Interviewed: ${d.interviewed}`}
              />
              <div
                className="gratter-bar gratter-bar--hired"
                style={{ height: `${(d.hired / maxVal) * 100}%` }}
                title={`Hired: ${d.hired}`}
              />
            </div>
            <span className="gratter-bar-label">{d.day}</span>
          </div>
        ))}
      </div>
      <div className="gratter-chart-legend">
        <span><span className="legend-dot legend-dot--applied" />Applied</span>
        <span><span className="legend-dot legend-dot--interviewed" />Interviewed</span>
        <span><span className="legend-dot legend-dot--hired" />Hired</span>
      </div>
    </div>
  );
};

/* ─── Recent Activity Feed ────────────────────────────────────────────────── */
const ACTIVITY_CONFIG = {
  APPLIED:              { color: '#2575fc', bg: '#eff6ff', emoji: '📥', verb: (name, job) => `${name} applied for ${job}` },
  REVIEWED:             { color: '#8b5cf6', bg: '#f5f3ff', emoji: '👀', verb: (name, job) => `${name}'s application reviewed for ${job}` },
  SHORTLISTED:          { color: '#10b981', bg: '#ecfdf5', emoji: '⭐', verb: (name, job) => `${name} shortlisted for ${job}` },
  INTERVIEW:            { color: '#f59e0b', bg: '#fffbeb', emoji: '🗓️', verb: (name, job) => `Interview scheduled for ${name} — ${job}` },
  INTERVIEW_SCHEDULED:  { color: '#f59e0b', bg: '#fffbeb', emoji: '🗓️', verb: (name, job) => `Interview scheduled for ${name} — ${job}` },
  HIRED:                { color: '#059669', bg: '#ecfdf5', emoji: '🎉', verb: (name, job) => `${name} hired for ${job}` },
  REJECTED:             { color: '#ef4444', bg: '#fef2f2', emoji: '❌', verb: (name, job) => `Application rejected for ${name} — ${job}` },
};

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  <  1) return 'just now';
  if (mins  < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

const RecentActivity = ({ applications }) => {
  const activities = useMemo(() => {
    return [...applications]
      .sort((a, b) => new Date(b.appliedDate) - new Date(a.appliedDate))
      .slice(0, 12)
      .map(app => {
        const cfg = ACTIVITY_CONFIG[app.status] || ACTIVITY_CONFIG.APPLIED;
        const name = app.applicantName || 'A candidate';
        const job  = app.jobTitle || 'a position';
        return {
          id:      app.id,
          text:    cfg.verb(name, job),
          emoji:   cfg.emoji,
          color:   cfg.color,
          bg:      cfg.bg,
          time:    app.appliedDate,
          status:  app.status,
        };
      });
  }, [applications]);

  if (activities.length === 0) {
    return <div className="ra-feed-empty">No recent recruiter activity.</div>;
  }

  return (
    <div className="ra-feed">
      {activities.map((act, i) => (
        <div key={act.id ?? i} className="ra-feed__item">
          <div
            className="ra-feed__dot"
            style={{ background: act.color, boxShadow: `0 0 0 3px ${act.bg}` }}
          />
          <div className="ra-feed__body">
            <span className="ra-feed__emoji">{act.emoji}</span>
            <span className="ra-feed__text">{act.text}</span>
          </div>
          <span className="ra-feed__time">{timeAgo(act.time)}</span>
        </div>
      ))}
    </div>
  );
};

/* ─── Applicant card (panel) ──────────────────────────────────────────────── */
const ApplicantCard = memo(({ app, onStatusChange, onScheduleInterview, updatingId }) => (
  <div className="applicant-card">
    <div className="applicant-card__header">
      <div className="applicant-card__identity">
        <span className="applicant-card__name">{app.applicantName || '—'}</span>
        <a href={`mailto:${app.applicantEmail}`} className="applicant-card__email">
          {app.applicantEmail}
        </a>
      </div>
      <span className={`status-badge ${statusClass(app.status)}`}>
        {app.status?.replace('_', ' ')}
      </span>
    </div>

    <div className="applicant-card__meta">
      <span><FaBriefcase /> {app.jobTitle}</span>
      {app.appliedDate && (
        <span>Applied {new Date(app.appliedDate).toLocaleDateString()}</span>
      )}
    </div>

    {app.resumeSkills && (
      <div className="applicant-card__skills">
        {app.resumeSkills.split(',').map(s => s.trim()).filter(Boolean).slice(0, 5).map((skill, i) => (
          <span key={i} className="applicant-skill-tag">{skill}</span>
        ))}
      </div>
    )}

    {app.status === 'INTERVIEW' && app.interviewDate && app.interviewTime && (
      <div className="dash-interview-details">
        <FaCalendarAlt className="dash-interview-icon" />
        <div>
          <strong>Interview Scheduled</strong>
          <p>
            {new Date(app.interviewDate).toLocaleDateString('en-US', {
              weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
            })} at {app.interviewTime}
          </p>
        </div>
      </div>
    )}

    <div className="applicant-card__actions">
      <select
        className={`status-select ${statusClass(app.status)}`}
        value={app.status}
        disabled={updatingId === app.id}
        onChange={(e) => onStatusChange(app.id, e.target.value)}
        aria-label="Update applicant status"
      >
        {STATUS_OPTIONS.map((s) => (
          <option key={s} value={s}>{s.replace('_', ' ')}</option>
        ))}
      </select>

      {(app.resumePath || app.resumeUrl) && (
        <a
          href={applicationService.downloadResumeUrl(app.id)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-sm resume-download-btn"
        >
          <FaDownload /> Resume
        </a>
      )}

      {app.status !== 'REJECTED' && app.status !== 'HIRED' && (
        <button
          className="btn btn-sm btn-schedule-dash"
          onClick={() => onScheduleInterview(app)}
        >
          <FaCalendarAlt /> Interview
        </button>
      )}
    </div>
  </div>
));

/* ─── Job row ─────────────────────────────────────────────────────────────── */
const JobRow = memo(({ job, onView }) => (
  <tr>
    <td data-label="Title">
      <div className="gratter-job-cell">
        <div className="gratter-job-avatar">{(job.title || 'J')[0]}</div>
        <div>
          <div className="gratter-job-title">
            <Link to={`/job/${job.id}`}>{job.title}</Link>
          </div>
          <div className="gratter-job-loc"><FaMapMarkerAlt /> {job.location || '—'}</div>
        </div>
      </div>
    </td>
    <td data-label="Status">
      <span className={`gratter-job-status gratter-job-status--${job.status?.toLowerCase()}`}>
        {job.status}
      </span>
    </td>
    <td data-label="Work Mode">{job.workMode || '—'}</td>
    <td data-label="Apps">{job.applicationCount || 0}</td>
    <td data-label="Action">
      <button className="gratter-action-btn" onClick={() => onView(job)} title="View applicants">
        <FaUsers />
      </button>
    </td>
  </tr>
));

/* ─── Recent application row ──────────────────────────────────────────────── */
const AppRow = memo(({ app, onStatusChange, onScheduleInterview, updatingId }) => (
  <tr>
    <td data-label="Applicant">
      <div className="gratter-job-cell">
        <div className="gratter-app-avatar">{(app.applicantName || 'A')[0]}</div>
        <div>
          <div className="gratter-job-title">{app.applicantName || '—'}</div>
          <div className="gratter-job-loc">{app.jobTitle}</div>
        </div>
      </div>
    </td>
    <td data-label="Status">
      <span className={`gratter-job-status gratter-job-status--${statusClass(app.status)}`}>
        {app.status?.replace('_', ' ')}
      </span>
    </td>
    <td data-label="Applied">
      {app.appliedDate ? new Date(app.appliedDate).toLocaleDateString() : '—'}
    </td>
    <td data-label="Action">
      <div className="gratter-app-actions">
        {(app.resumePath || app.resumeUrl) && (
          <a
            href={applicationService.downloadResumeUrl(app.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="gratter-action-btn gratter-action-btn--dl"
            title="Download Resume"
          >
            <FaDownload />
          </a>
        )}
        {app.status !== 'REJECTED' && app.status !== 'HIRED' && (
          <button
            className="gratter-action-btn gratter-action-btn--cal"
            onClick={() => onScheduleInterview(app)}
            title="Schedule Interview"
          >
            <FaCalendarAlt />
          </button>
        )}
        <select
          className="gratter-inline-select"
          value={app.status}
          disabled={updatingId === app.id}
          onChange={(e) => onStatusChange(app.id, e.target.value)}
          aria-label="Update status"
        >
          {STATUS_OPTIONS.map(s => (
            <option key={s} value={s}>{s.replace('_', ' ')}</option>
          ))}
        </select>
      </div>
    </td>
  </tr>
));

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN DASHBOARD
═══════════════════════════════════════════════════════════════════════════ */
function Dashboard() {
  const { user } = useAuth();

  const [allApplications, setAllApplications] = useState([]);
  const [jobs, setJobs]                       = useState([]);
  const [loadingDash, setLoadingDash]         = useState(true);

  // Applicant panel (per-job drill-down)
  const [selectedJob, setSelectedJob]   = useState(null);
  const [jobApps, setJobApps]           = useState([]);
  const [loadingApps, setLoadingApps]   = useState(false);
  const [updatingId, setUpdatingId]     = useState(null);

  // Schedule modal
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedApp, setSelectedApp]             = useState(null);
  const [interviewDate, setInterviewDate]         = useState('');
  const [interviewTime, setInterviewTime]         = useState('');
  const [scheduling, setScheduling]               = useState(false);

  useEffect(() => { fetchDashboard(); }, []);

  const fetchDashboard = async () => {
    setLoadingDash(true);
    try {
      const jobsRes = await jobService.getAllJobs(0, 100);
      const allJobs = jobsRes.data?.content || jobsRes.data || [];
      const myJobs  = allJobs.filter(j => j.postedBy === user?.userId);
      setJobs(myJobs);

      if (myJobs.length > 0) {
        const results = await Promise.allSettled(
          myJobs.map(j => applicationService.getApplicationsByJob(j.id))
        );
        const all = results
          .filter(r => r.status === 'fulfilled')
          .flatMap(r => r.value.data || []);
        const seen = new Set();
        const unique = all.filter(a => { if (seen.has(a.id)) return false; seen.add(a.id); return true; });
        unique.sort((a, b) => new Date(b.appliedDate) - new Date(a.appliedDate));
        setAllApplications(unique);
      } else {
        setAllApplications([]);
      }
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoadingDash(false);
    }
  };

  /* ── Analytics ── */
  const stats = useMemo(() => ({
    postedJobs:   jobs.length,
    shortlisted:  allApplications.filter(a => a.status === 'SHORTLISTED').length,
    applications: allApplications.length,
    interviews:   allApplications.filter(a => a.status === 'INTERVIEW' || a.status === 'INTERVIEW_SCHEDULED').length,
    hired:        allApplications.filter(a => a.status === 'HIRED').length,
    views:        jobs.reduce((s, j) => s + (j.viewCount || 0), 0),
  }), [jobs, allApplications]);

  /* ── Per-job applicant panel ── */
  const viewApplicants = useCallback(async (job) => {
    setSelectedJob(job);
    setJobApps([]);
    setLoadingApps(true);
    try {
      const res = await applicationService.getApplicationsByJob(job.id);
      setJobApps(res.data || []);
    } catch {
      toast.error('Failed to load applicants.');
    } finally {
      setLoadingApps(false);
    }
  }, []);

  const closePanel = useCallback(() => { setSelectedJob(null); setJobApps([]); }, []);

  /* ── Status update ── */
  const handleStatusChange = useCallback(async (appId, newStatus, isPanel = false) => {
    setUpdatingId(appId);
    try {
      await applicationService.updateStatus(appId, newStatus);
      const updater = (prev) => prev.map(a => a.id === appId ? { ...a, status: newStatus } : a);
      if (isPanel) setJobApps(updater);
      else setAllApplications(updater);
      toast.success('Status updated.');
    } catch {
      toast.error('Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  }, []);

  /* ── Schedule interview ── */
  const handleScheduleInterview = useCallback((app) => {
    setSelectedApp(app);
    if (app.interviewDate) setInterviewDate(app.interviewDate);
    if (app.interviewTime) setInterviewTime(app.interviewTime);
    setShowScheduleModal(true);
  }, []);

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (!interviewDate || !interviewTime) { toast.error('Please select both date and time.'); return; }
    setScheduling(true);
    try {
      await applicationService.scheduleInterview(selectedApp.id, interviewDate, interviewTime);
      const updater = (prev) => prev.map(a =>
        a.id === selectedApp.id ? { ...a, status: 'INTERVIEW', interviewDate, interviewTime } : a
      );
      setAllApplications(updater);
      setJobApps(updater);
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

  /* ── Stat card config ── */
  const statCards = [
    { label: 'Posted Jobs',   val: stats.postedJobs,   icon: <FaBriefcase />,    color: '#ff6b6b', bg: '#fff0f0' },
    { label: 'Shortlisted',   val: stats.shortlisted,  icon: <FaBookmark />,     color: '#4ecdc4', bg: '#f0fffe' },
    { label: 'Applications',  val: stats.applications, icon: <FaClipboardList />,color: '#45b7d1', bg: '#f0f8ff' },
    { label: 'Interviews',    val: stats.interviews,   icon: <FaCalendarAlt />,  color: '#96ceb4', bg: '#f0fff4' },
    { label: 'Profile Views', val: `${stats.views}`,   icon: <FaEye />,          color: '#ffeaa7', bg: '#fffdf0' },
  ];

  if (loadingDash) {
    return (
      <div className="gratter-dashboard">
        <div className="gratter-loading">Loading dashboard…</div>
      </div>
    );
  }

  return (
    <div className="gratter-dashboard">

      {/* ══ STAT CARDS ══ */}
      <div className="gratter-stats">
        {statCards.map(({ label, val, icon, color, bg }) => (
          <div key={label} className="gratter-stat-card" style={{ '--card-bg': bg, '--card-color': color }}>
            <div className="gratter-stat-body">
              <div className="gratter-stat-label">{label}</div>
              <div className="gratter-stat-val">{val}</div>
            </div>
            <div className="gratter-stat-icon-wrap" style={{ background: bg, color }}>
              {icon}
            </div>
          </div>
        ))}
      </div>

      {/* ══ CHARTS ROW ══ */}
      <div className="gratter-charts-row gratter-charts-row--3">

        {/* Hiring Pipeline (bar by day) */}
        <div className="gratter-card gratter-card--chart">
          <div className="gratter-card-header">
            <h2>Hiring Pipeline</h2>
            <span className="gratter-card-badge">Weekly</span>
          </div>
          <HiringPipelineChart applications={allApplications} />
        </div>

        {/* Recent Activity (replaces Application Trend) */}
        <div className="gratter-card gratter-card--chart">
          <div className="gratter-card-header">
            <h2>📋 Recent Activity</h2>
          </div>
          <RecentActivity applications={allApplications} />
        </div>

        {/* Status Breakdown (donut) */}
        <div className="gratter-card gratter-card--chart">
          <div className="gratter-card-header">
            <h2>📊 Status Breakdown</h2>
          </div>
          <HiringPipelineDonut applications={allApplications} />
        </div>

      </div>

      {/* ══ TABLES ROW ══ */}
      <div className="gratter-tables-row">

        {/* Recent Job Posts */}
        <div className="gratter-card">
          <div className="gratter-card-header">
            <h2>Recent Job Posts</h2>
            <Link to="/post-job" className="gratter-view-all">+ Post Job</Link>
          </div>

          {jobs.length === 0 ? (
            <div className="gratter-empty">No jobs posted yet.</div>
          ) : (
            <div className="gratter-table-wrap">
              <table className="gratter-table">
                <thead>
                  <tr>
                    <th>Job Information</th>
                    <th>Status</th>
                    <th>Work Mode</th>
                    <th>Apps</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.slice(0, 5).map(job => (
                    <JobRow key={job.id} job={job} onView={viewApplicants} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {jobs.length > 5 && (
            <div className="gratter-view-all-row">
              <Link to="/applications" className="gratter-view-all">View All</Link>
            </div>
          )}
        </div>

        {/* Recent Applications */}
        <div className="gratter-card">
          <div className="gratter-card-header">
            <h2>Recent Applications</h2>
            <Link to="/applications" className="gratter-view-all">View All</Link>
          </div>

          {allApplications.length === 0 ? (
            <div className="gratter-empty">No applications received yet.</div>
          ) : (
            <div className="gratter-table-wrap">
              <table className="gratter-table">
                <thead>
                  <tr>
                    <th>Applicant</th>
                    <th>Status</th>
                    <th>Applied</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {allApplications.slice(0, 5).map(app => (
                    <AppRow
                      key={app.id}
                      app={app}
                      onStatusChange={(id, status) => handleStatusChange(id, status, false)}
                      onScheduleInterview={handleScheduleInterview}
                      updatingId={updatingId}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* ══ APPLICANT PANEL (per-job drill-down) ══ */}
      {selectedJob && (
        <div className="gratter-card gratter-panel">
          <div className="gratter-card-header">
            <h2><FaUsers style={{ marginRight: '0.5rem', color: '#4ecdc4' }} />{selectedJob.title} — Applicants</h2>
            <button className="gratter-close-btn" onClick={closePanel}><FaTimes /> Close</button>
          </div>

          {loadingApps ? (
            <div className="gratter-loading">Loading applicants…</div>
          ) : jobApps.length === 0 ? (
            <div className="gratter-empty">No applicants yet for this job.</div>
          ) : (
            <div className="applicant-cards-grid">
              {jobApps.map(app => (
                <ApplicantCard
                  key={app.id}
                  app={app}
                  onStatusChange={(id, status) => handleStatusChange(id, status, true)}
                  onScheduleInterview={handleScheduleInterview}
                  updatingId={updatingId}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ══ SCHEDULE INTERVIEW MODAL ══ */}
      {showScheduleModal && selectedApp && (
        <div className="modal-overlay" onClick={closeScheduleModal}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3><FaCalendarAlt /> Schedule Interview</h3>
              <button className="modal-close" onClick={closeScheduleModal} disabled={scheduling}><FaTimes /></button>
            </div>
            <div className="modal-body">
              <p className="modal-subtitle">
                For <strong>{selectedApp.applicantName}</strong> — <strong>{selectedApp.jobTitle}</strong>
              </p>
              <form onSubmit={handleScheduleSubmit} className="schedule-form">
                <div className="form-group">
                  <label htmlFor="d-date">Interview Date *</label>
                  <input id="d-date" type="date" value={interviewDate}
                    onChange={e => setInterviewDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]} required className="form-input" />
                </div>
                <div className="form-group">
                  <label htmlFor="d-time">Interview Time *</label>
                  <input id="d-time" type="time" value={interviewTime}
                    onChange={e => setInterviewTime(e.target.value)} required className="form-input" />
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

export default Dashboard;
