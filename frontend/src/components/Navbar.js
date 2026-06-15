import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FaUser, FaHeart, FaBuilding, FaTachometerAlt, FaMoon, FaSun, FaBars } from 'react-icons/fa';
import { profileService } from '../services/api';
import ProfileSidebar from './ProfileSidebar';
import './Navbar.css';

function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [profileImage, setProfileImage] = useState(null);
  const [userInitials, setUserInitials] = useState('');
  const [profile, setProfile] = useState(null);
  const [completion, setCompletion] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      fetchProfileImage();
    }
  }, [isAuthenticated]);

  const fetchProfileImage = async () => {
    try {
      const res = await profileService.getProfile();
      const p = res.data.profile;
      setProfile(p);
      setCompletion(res.data.profileCompletion || 0);
      setProfileImage(p.profileImage);
      
      // Calculate initials
      const displayName = p.firstName || p.lastName
        ? `${p.firstName || ''} ${p.lastName || ''}`.trim()
        : p.fullName || user?.email || '';
      
      const initials = displayName
        ? displayName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
        : '?';
      
      setUserInitials(initials);
    } catch (err) {
      console.error('Failed to fetch profile image:', err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <svg className="brand-logo-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
              <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#7b2ff7"/>
                <stop offset="100%" stopColor="#2575fc"/>
              </linearGradient>
            </defs>
            <circle cx="24" cy="24" r="24" fill="url(#bgGrad)"/>
            <rect x="13" y="12" width="4" height="14" rx="1.5" fill="white"/>
            <rect x="31" y="12" width="4" height="14" rx="1.5" fill="white"/>
            <path d="M13 17 Q24 9 35 17" stroke="white" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
            <rect x="10" y="26" width="28" height="3.5" rx="1.5" fill="white"/>
            <rect x="15" y="29.5" width="3" height="5" rx="1" fill="white"/>
            <rect x="30" y="29.5" width="3" height="5" rx="1" fill="white"/>
          </svg>
          <div className="brand-text">
            <div className="brand-name">
              <span className="brand-hire">Hire</span><span className="brand-bridge">Bridge</span>
            </div>
            <p className="brand-tagline">Bridging Talent with Opportunity</p>
          </div>
        </Link>
        <ul className="nav-menu">
          <li className="nav-item">
            <Link to="/" className="nav-link">Jobs</Link>
          </li>
          <li className="nav-item">
            <Link to="/companies" className="nav-link">
              <FaBuilding /> Companies
            </Link>
          </li>
          {isAuthenticated ? (
            <>
              {user?.role === 'ADMIN' && (
                <li className="nav-item">
                  <Link to="/admin" className="nav-link">
                    <FaTachometerAlt /> Admin
                  </Link>
                </li>
              )}
              {user?.role === 'EMPLOYER' && (
                <>
                  <li className="nav-item">
                    <Link to="/post-job" className="nav-link">Post Job</Link>
                  </li>
                  <li className="nav-item">
                    <Link to="/dashboard" className="nav-link">
                      <FaTachometerAlt /> Dashboard
                    </Link>
                  </li>
                </>
              )}
              {user?.role === 'JOBSEEKER' && (
                <>
                  <li className="nav-item">
                    <Link to="/saved-jobs" className="nav-link">
                      <FaHeart /> Saved
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link to="/applications" className="nav-link">My Applications</Link>
                  </li>
                  <li className="nav-item">
                    <Link to="/upload-resume" className="nav-link">📄 Resume</Link>
                  </li>
                </>
              )}
              <li className="nav-item">
                <Link to="/profile" className="nav-link nav-profile-link">
                  {profileImage ? (
                    <img 
                      src={`http://localhost:8080/${profileImage}`} 
                      alt="Profile" 
                      className="nav-avatar-img"
                    />
                  ) : (
                    <div className="nav-avatar-initials">{userInitials}</div>
                  )}
                  <span>Profile</span>
                </Link>
              </li>
              <li className="nav-item">
                <button onClick={handleLogout} className="nav-link logout-btn">
                  Logout
                </button>
              </li>
              {/* ── Sidebar trigger ── */}
              <li className="nav-item">
                <button
                  className="ps-trigger-btn"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Open profile menu"
                  aria-expanded={sidebarOpen}
                >
                  {profileImage ? (
                    <img
                      src={`http://localhost:8080/${profileImage}`}
                      alt="Profile"
                      className="ps-trigger-avatar"
                    />
                  ) : (
                    <span className="ps-trigger-initials">{userInitials}</span>
                  )}
                  <FaBars />
                </button>
              </li>
            </>
          ) : (
            <>
              <li className="nav-item">
                <Link to="/login" className="nav-link">Login</Link>
              </li>
              <li className="nav-item">
                <Link to="/register" className="btn btn-primary">Register</Link>
              </li>
            </>
          )}
          <li className="nav-item">
            <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle theme">
              {theme === 'light' ? <><FaMoon /> Dark</> : <><FaSun /> Light</>}
            </button>
          </li>
        </ul>
      </div>

      {/* ── Profile Sidebar Drawer ── */}
      {isAuthenticated && (
        <ProfileSidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          profile={profile}
          completion={completion}
          profileImage={profileImage}
        />
      )}
    </nav>
  );
}

export default Navbar;
