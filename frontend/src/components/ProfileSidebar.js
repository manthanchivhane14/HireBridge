import React, { useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FaHome, FaBriefcase, FaChartBar, FaCog, FaBell,
  FaUser, FaSignOutAlt, FaTimes, FaSearch, FaStar,
  FaBuilding, FaTachometerAlt, FaHeart, FaFileAlt,
} from 'react-icons/fa';
import './ProfileSidebar.css';

/* ─── helpers ─────────────────────────────────────────────────────────────── */
function getInitials(name = '') {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '?';
}

function CompletionRing({ pct = 0 }) {
  const r = 22;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <svg className="ps-ring" viewBox="0 0 52 52" aria-hidden="true">
      <circle cx="26" cy="26" r={r} className="ps-ring-track" />
      <circle
        cx="26" cy="26" r={r}
        className="ps-ring-fill"
        strokeDasharray={`${dash} ${circ}`}
        strokeDashoffset={circ * 0.25}   /* start at top */
      />
    </svg>
  );
}

/* ─── component ───────────────────────────────────────────────────────────── */
export default function ProfileSidebar({
  open,
  onClose,
  profile,
  completion = 0,
  profileImage,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const drawerRef = useRef(null);

  const displayName = profile
    ? [profile.firstName, profile.lastName].filter(Boolean).join(' ') ||
      profile.fullName ||
      user?.email
    : user?.email || '';

  const initials = getInitials(displayName);
  const role = user?.role || '';

  /* close on Escape */
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  /* trap focus inside drawer when open */
  useEffect(() => {
    if (open && drawerRef.current) {
      const focusable = drawerRef.current.querySelectorAll(
        'a, button, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length) focusable[0].focus();
    }
  }, [open]);

  const handleLogout = () => {
    logout();
    onClose();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  /* ── menu items per role ── */
  const menuItems = [
    { icon: <FaHome />,     label: 'Home',            path: '/',            roles: ['JOBSEEKER', 'EMPLOYER', 'ADMIN'] },
    { icon: <FaBriefcase />,label: 'Jobs',            path: '/',            roles: ['JOBSEEKER'] },
    { icon: <FaHeart />,    label: 'Saved Jobs',      path: '/saved-jobs',  roles: ['JOBSEEKER'] },
    { icon: <FaFileAlt />,  label: 'My Applications', path: '/applications',roles: ['JOBSEEKER'] },
    { icon: <FaBriefcase />,label: 'Post a Job',      path: '/post-job',    roles: ['EMPLOYER'] },
    { icon: <FaTachometerAlt />, label: 'Dashboard',  path: '/dashboard',   roles: ['EMPLOYER'] },
    { icon: <FaTachometerAlt />, label: 'Admin Panel',path: '/admin',       roles: ['ADMIN'] },
    { icon: <FaBuilding />, label: 'Companies',       path: '/companies',   roles: ['JOBSEEKER', 'EMPLOYER', 'ADMIN'] },
    { icon: <FaChartBar />, label: 'Profile',         path: '/profile',     roles: ['JOBSEEKER', 'EMPLOYER', 'ADMIN'] },
    { icon: <FaCog />,      label: 'Profile Settings',path: '/profile-settings', roles: ['JOBSEEKER', 'EMPLOYER', 'ADMIN'] },
    { icon: <FaBell />,     label: 'Notifications',   path: '/profile-settings#notifications', roles: ['JOBSEEKER', 'EMPLOYER', 'ADMIN'] },
    { icon: <FaUser />,     label: 'Account',         path: '/profile-settings#account', roles: ['JOBSEEKER', 'EMPLOYER', 'ADMIN'] },
  ];

  const visibleItems = menuItems.filter((m) => m.roles.includes(role));

  return (
    <>
      {/* ── Backdrop ── */}
      <div
        className={`ps-backdrop ${open ? 'ps-backdrop--visible' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* ── Drawer ── */}
      <aside
        ref={drawerRef}
        className={`ps-drawer ${open ? 'ps-drawer--open' : ''}`}
        aria-label="Profile menu"
        role="dialog"
        aria-modal="true"
      >
        {/* Close button */}
        <button className="ps-close-btn" onClick={onClose} aria-label="Close menu">
          <FaTimes />
        </button>

        {/* ── Profile header ── */}
        <div className="ps-header">
          <div className="ps-avatar-wrap">
            {profileImage ? (
              <img
                src={`http://localhost:8080/${profileImage}`}
                alt={displayName}
                className="ps-avatar-img"
              />
            ) : (
              <div className="ps-avatar-initials">{initials}</div>
            )}
            <CompletionRing pct={completion} />
          </div>

          <div className="ps-header-info">
            <h2 className="ps-name">{displayName}</h2>
            <span className="ps-role-badge">{role}</span>
            <div className="ps-completion-row">
              <div className="ps-completion-bar">
                <div
                  className="ps-completion-fill"
                  style={{ width: `${completion}%` }}
                />
              </div>
              <span className="ps-completion-pct">{completion}%</span>
            </div>
            <p className="ps-completion-label">Profile completion</p>
          </div>
        </div>

        {/* ── Quick actions (jobseeker only) ── */}
        {role === 'JOBSEEKER' && (
          <div className="ps-quick-actions">
            <Link
              to="/"
              className="ps-quick-card"
              onClick={onClose}
            >
              <span className="ps-quick-icon"><FaSearch /></span>
              <span className="ps-quick-label">Search Jobs</span>
            </Link>
            <Link
              to="/?recommended=true"
              className="ps-quick-card ps-quick-card--accent"
              onClick={onClose}
            >
              <span className="ps-quick-icon"><FaStar /></span>
              <span className="ps-quick-label">Recommended</span>
            </Link>
          </div>
        )}

        {/* ── Navigation menu ── */}
        <nav className="ps-nav" aria-label="Sidebar navigation">
          <ul className="ps-menu">
            {visibleItems.map((item) => (
              <li key={item.path + item.label}>
                <Link
                  to={item.path}
                  className={`ps-menu-item ${isActive(item.path) ? 'ps-menu-item--active' : ''}`}
                  onClick={onClose}
                >
                  <span className="ps-menu-icon">{item.icon}</span>
                  <span className="ps-menu-label">{item.label}</span>
                  {isActive(item.path) && <span className="ps-active-dot" aria-hidden="true" />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* ── Logout ── */}
        <div className="ps-footer">
          <button className="ps-logout-btn" onClick={handleLogout}>
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
