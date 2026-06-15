import React from 'react';
import { Link } from 'react-router-dom';
import {
  FaEnvelope, FaLinkedin, FaGithub, FaInstagram,
  FaArrowRight, FaHeart,
} from 'react-icons/fa';
import './Footer.css';

const NAV_LINKS = [
  { label: 'Home',      to: '/' },
  { label: 'Jobs',      to: '/' },
  { label: 'Companies', to: '/companies' },
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Profile',   to: '/profile' },
];

const TOOL_LINKS = [
  { label: 'Resume Upload',     to: '/upload-resume' },
  { label: 'Saved Jobs',        to: '/saved-jobs' },
  { label: 'My Applications',   to: '/applications' },
  { label: 'Profile Settings',  to: '/profile-settings' },
];

const SOCIAL = [
  {
    icon: <FaEnvelope />,
    label: 'Email',
    href: 'mailto:hello@hirebridge.dev',
    handle: 'hello@hirebridge.dev',
  },
  {
    icon: <FaLinkedin />,
    label: 'LinkedIn',
    href: 'https://linkedin.com',
    handle: '/hirebridge',
  },
  {
    icon: <FaGithub />,
    label: 'GitHub',
    href: 'https://github.com',
    handle: '/hirebridge',
  },
  {
    icon: <FaInstagram />,
    label: 'Instagram',
    href: 'https://instagram.com',
    handle: '@hirebridge',
  },
];

export default function Footer() {
  return (
    <footer className="hb-footer" aria-label="Site footer">

      {/* ── gradient accent bar ── */}
      <div className="hb-footer-accent" aria-hidden="true" />

      <div className="hb-footer-inner">

        {/* ════════════════════════════════
            TOP GRID
        ════════════════════════════════ */}
        <div className="hb-footer-grid">

          {/* ── Col 1: Brand ── */}
          <div className="hb-footer-brand">
            {/* Logo mark */}
            <Link to="/" className="hb-footer-logo" aria-label="HireBridge home">
              <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <defs>
                  <linearGradient id="ftGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#7b2ff7" />
                    <stop offset="100%" stopColor="#2575fc" />
                  </linearGradient>
                </defs>
                <circle cx="24" cy="24" r="24" fill="url(#ftGrad)" />
                <rect x="13" y="12" width="4" height="14" rx="1.5" fill="white" />
                <rect x="31" y="12" width="4" height="14" rx="1.5" fill="white" />
                <path d="M13 17 Q24 9 35 17" stroke="white" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                <rect x="10" y="26" width="28" height="3.5" rx="1.5" fill="white" />
                <rect x="15" y="29.5" width="3" height="5" rx="1" fill="white" />
                <rect x="30" y="29.5" width="3" height="5" rx="1" fill="white" />
              </svg>
              <span className="hb-footer-wordmark">
                <span className="hb-hire">Hire</span><span className="hb-bridge">Bridge</span>
              </span>
            </Link>

            <p className="hb-footer-tagline">Bridging Talent with Opportunity</p>
            <p className="hb-footer-desc">
              A smarter way for job seekers and employers to connect —
              faster applications, better matches, real results.
            </p>

            {/* CTA pill */}
            <Link to="/register" className="hb-footer-cta">
              Get started free <FaArrowRight className="hb-cta-arrow" />
            </Link>
          </div>

          {/* ── Col 2: Quick Links ── */}
          <div className="hb-footer-col">
            <h4 className="hb-footer-col-title">
              <span className="hb-col-dot" aria-hidden="true" />
              Quick Links
            </h4>
            <ul className="hb-footer-list">
              {NAV_LINKS.map(({ label, to }) => (
                <li key={label}>
                  <Link to={to} className="hb-footer-link">
                    <FaArrowRight className="hb-link-arrow" aria-hidden="true" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Col 3: Career Tools ── */}
          <div className="hb-footer-col">
            <h4 className="hb-footer-col-title">
              <span className="hb-col-dot" aria-hidden="true" />
              Career Tools
            </h4>
            <ul className="hb-footer-list">
              {TOOL_LINKS.map(({ label, to }) => (
                <li key={label}>
                  <Link to={to} className="hb-footer-link">
                    <FaArrowRight className="hb-link-arrow" aria-hidden="true" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Col 4: Contact & Social ── */}
          <div className="hb-footer-col">
            <h4 className="hb-footer-col-title">
              <span className="hb-col-dot" aria-hidden="true" />
              Connect
            </h4>
            <ul className="hb-footer-social-list">
              {SOCIAL.map(({ icon, label, href, handle }) => (
                <li key={label}>
                  <a
                    href={href}
                    className="hb-social-row"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${label}: ${handle}`}
                  >
                    <span className="hb-social-icon" aria-hidden="true">{icon}</span>
                    <span className="hb-social-info">
                      <span className="hb-social-label">{label}</span>
                      <span className="hb-social-handle">{handle}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

        </div>{/* /grid */}

        {/* ════════════════════════════════
            DIVIDER
        ════════════════════════════════ */}
        <div className="hb-footer-divider" aria-hidden="true" />

        {/* ════════════════════════════════
            BOTTOM BAR
        ════════════════════════════════ */}
        <div className="hb-footer-bottom">
          <p className="hb-footer-copy">
            © {new Date().getFullYear()} HireBridge. All rights reserved.
          </p>
          <p className="hb-footer-made">
            Made with <FaHeart className="hb-heart" aria-label="love" /> for job seekers everywhere
          </p>
        </div>

      </div>{/* /inner */}
    </footer>
  );
}
