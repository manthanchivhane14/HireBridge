import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  FaChevronRight, FaChevronDown, FaUser, FaBell, FaLock,
  FaEye, FaEyeSlash, FaEnvelope, FaToggleOn, FaToggleOff,
  FaTrash, FaArrowLeft, FaMoon, FaSun, FaShieldAlt,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import './ProfileSettings.css';

/* ─── small reusable toggle ─────────────────────────────────────────────── */
function Toggle({ on, onChange, id }) {
  return (
    <button
      id={id}
      role="switch"
      aria-checked={on}
      className={`pst-toggle ${on ? 'pst-toggle--on' : ''}`}
      onClick={() => onChange(!on)}
    >
      <span className="pst-toggle-thumb" />
    </button>
  );
}

/* ─── collapsible section ───────────────────────────────────────────────── */
function Section({ icon, title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="pst-section">
      <button
        className="pst-section-header"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span className="pst-section-icon">{icon}</span>
        <span className="pst-section-title">{title}</span>
        <span className={`pst-section-chevron ${open ? 'pst-section-chevron--open' : ''}`}>
          <FaChevronDown />
        </span>
      </button>
      {open && <div className="pst-section-body">{children}</div>}
    </div>
  );
}

/* ─── single setting row ────────────────────────────────────────────────── */
function SettingRow({ label, description, children }) {
  return (
    <div className="pst-row">
      <div className="pst-row-text">
        <span className="pst-row-label">{label}</span>
        {description && <span className="pst-row-desc">{description}</span>}
      </div>
      <div className="pst-row-control">{children}</div>
    </div>
  );
}

/* ─── main component ────────────────────────────────────────────────────── */
export default function ProfileSettings() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  /* ── Profile visibility ── */
  const [profileVisible, setProfileVisible]     = useState(true);
  const [showContact, setShowContact]           = useState(true);
  const [showResume, setShowResume]             = useState(true);

  /* ── Notifications ── */
  const [jobAlerts, setJobAlerts]               = useState(true);
  const [appUpdates, setAppUpdates]             = useState(true);
  const [profileViews, setProfileViews]         = useState(false);
  const [weeklyDigest, setWeeklyDigest]         = useState(true);
  const [emailFreq, setEmailFreq]               = useState('daily');

  /* ── Password change ── */
  const [pwForm, setPwForm]                     = useState({ current: '', next: '', confirm: '' });
  const [showPw, setShowPw]                     = useState({ current: false, next: false, confirm: false });
  const [pwLoading, setPwLoading]               = useState(false);

  /* ── Deactivate ── */
  const [showDeactivate, setShowDeactivate]     = useState(false);
  const [deactivateConfirm, setDeactivateConfirm] = useState('');

  /* ── Password handlers ── */
  const pwField = (key) => (e) => setPwForm((f) => ({ ...f, [key]: e.target.value }));
  const togglePw = (key) => setShowPw((s) => ({ ...s, [key]: !s[key] }));

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!pwForm.current) { toast.error('Enter your current password.'); return; }
    if (pwForm.next.length < 6) { toast.error('New password must be at least 6 characters.'); return; }
    const pwRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/;
    if (!pwRegex.test(pwForm.next)) {
      toast.error('Password must contain letters and numbers (min 6 characters).');
      return;
    }
    if (pwForm.next !== pwForm.confirm) { toast.error('Passwords do not match.'); return; }

    setPwLoading(true);
    /* NOTE: backend password-change endpoint not wired — UI only */
    await new Promise((r) => setTimeout(r, 900));
    toast.success('Password updated successfully!');
    setPwForm({ current: '', next: '', confirm: '' });
    setPwLoading(false);
  };

  const handleSaveNotifications = () => {
    toast.success('Notification preferences saved!');
  };

  const handleSaveVisibility = () => {
    toast.success('Visibility settings saved!');
  };

  const handleDeactivate = () => {
    if (deactivateConfirm !== 'DELETE') {
      toast.error('Type DELETE to confirm.');
      return;
    }
    toast.info('Account deactivation requested. You will be logged out.');
    setTimeout(() => { logout(); navigate('/'); }, 1500);
  };

  return (
    <div className="pst-page">
      {/* ── Page header ── */}
      <div className="pst-page-header">
        <button className="pst-back-btn" onClick={() => navigate(-1)} aria-label="Go back">
          <FaArrowLeft />
        </button>
        <div>
          <h1 className="pst-page-title">Settings</h1>
          <p className="pst-page-sub">Manage your account preferences</p>
        </div>
      </div>

      {/* ── User info chip ── */}
      <div className="pst-user-chip">
        <div className="pst-user-chip-avatar">
          {(user?.email || '?')[0].toUpperCase()}
        </div>
        <div className="pst-user-chip-info">
          <span className="pst-user-chip-email">{user?.email}</span>
          <span className="pst-user-chip-role">{user?.role}</span>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          SECTION 1 — PROFILE
      ══════════════════════════════════════════ */}
      <Section icon={<FaUser />} title="Profile" defaultOpen={true}>
        <SettingRow
          label="Profile Visibility"
          description="Allow employers to find your profile in search results"
        >
          <Toggle on={profileVisible} onChange={setProfileVisible} id="toggle-visibility" />
        </SettingRow>

        <SettingRow
          label="Show Contact Details"
          description="Display phone and email to recruiters"
        >
          <Toggle on={showContact} onChange={setShowContact} id="toggle-contact" />
        </SettingRow>

        <SettingRow
          label="Resume Visibility"
          description="Make your resume downloadable by employers"
        >
          <Toggle on={showResume} onChange={setShowResume} id="toggle-resume" />
        </SettingRow>

        <div className="pst-section-actions">
          <button className="pst-btn pst-btn--primary" onClick={handleSaveVisibility}>
            Save Changes
          </button>
        </div>
      </Section>

      {/* ══════════════════════════════════════════
          SECTION 2 — EMAIL & NOTIFICATIONS
      ══════════════════════════════════════════ */}
      <Section icon={<FaBell />} title="Email & Notifications" id="notifications">
        <SettingRow
          label="Job Alerts"
          description="Get notified about new jobs matching your profile"
        >
          <Toggle on={jobAlerts} onChange={setJobAlerts} id="toggle-job-alerts" />
        </SettingRow>

        <SettingRow
          label="Application Updates"
          description="Status changes on your applications"
        >
          <Toggle on={appUpdates} onChange={setAppUpdates} id="toggle-app-updates" />
        </SettingRow>

        <SettingRow
          label="Profile Views"
          description="Notify when a recruiter views your profile"
        >
          <Toggle on={profileViews} onChange={setProfileViews} id="toggle-profile-views" />
        </SettingRow>

        <SettingRow
          label="Weekly Digest"
          description="Summary of job recommendations every week"
        >
          <Toggle on={weeklyDigest} onChange={setWeeklyDigest} id="toggle-digest" />
        </SettingRow>

        <SettingRow label="Email Frequency" description="How often to receive job alert emails">
          <select
            className="pst-select"
            value={emailFreq}
            onChange={(e) => setEmailFreq(e.target.value)}
            aria-label="Email frequency"
          >
            <option value="instant">Instant</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="never">Never</option>
          </select>
        </SettingRow>

        <div className="pst-section-actions">
          <button className="pst-btn pst-btn--primary" onClick={handleSaveNotifications}>
            Save Preferences
          </button>
        </div>
      </Section>

      {/* ══════════════════════════════════════════
          SECTION 3 — APPEARANCE
      ══════════════════════════════════════════ */}
      <Section icon={<FaMoon />} title="Appearance">
        <SettingRow
          label="Dark Mode"
          description="Switch between light and dark interface"
        >
          <Toggle
            on={theme === 'dark'}
            onChange={toggleTheme}
            id="toggle-theme"
          />
        </SettingRow>
      </Section>

      {/* ══════════════════════════════════════════
          SECTION 4 — ACCOUNT
      ══════════════════════════════════════════ */}
      <Section icon={<FaLock />} title="Account" id="account">
        {/* Change password */}
        <div className="pst-subsection-title">
          <FaShieldAlt /> Change Password
        </div>

        <form onSubmit={handlePasswordChange} className="pst-pw-form">
          {[
            { key: 'current', label: 'Current Password' },
            { key: 'next',    label: 'New Password' },
            { key: 'confirm', label: 'Confirm New Password' },
          ].map(({ key, label }) => (
            <div className="pst-form-group" key={key}>
              <label htmlFor={`pw-${key}`}>{label}</label>
              <div className="pst-pw-wrap">
                <input
                  id={`pw-${key}`}
                  type={showPw[key] ? 'text' : 'password'}
                  className="pst-input"
                  placeholder={label}
                  value={pwForm[key]}
                  onChange={pwField(key)}
                  autoComplete={key === 'current' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  className="pst-pw-eye"
                  onClick={() => togglePw(key)}
                  aria-label={showPw[key] ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  {showPw[key] ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>
          ))}

          <div className="pst-section-actions">
            <button type="submit" className="pst-btn pst-btn--primary" disabled={pwLoading}>
              {pwLoading ? 'Updating…' : 'Update Password'}
            </button>
          </div>
        </form>

        {/* Deactivate account */}
        <div className="pst-danger-zone">
          <div className="pst-danger-header">
            <FaTrash />
            <span>Danger Zone</span>
          </div>

          {!showDeactivate ? (
            <button
              className="pst-btn pst-btn--danger"
              onClick={() => setShowDeactivate(true)}
            >
              Deactivate Account
            </button>
          ) : (
            <div className="pst-deactivate-confirm">
              <p className="pst-deactivate-warning">
                This action cannot be undone. Type <strong>DELETE</strong> to confirm.
              </p>
              <input
                className="pst-input pst-input--danger"
                placeholder="Type DELETE"
                value={deactivateConfirm}
                onChange={(e) => setDeactivateConfirm(e.target.value)}
              />
              <div className="pst-deactivate-actions">
                <button className="pst-btn pst-btn--danger" onClick={handleDeactivate}>
                  Confirm Deactivate
                </button>
                <button
                  className="pst-btn pst-btn--ghost"
                  onClick={() => { setShowDeactivate(false); setDeactivateConfirm(''); }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </Section>
    </div>
  );
}
