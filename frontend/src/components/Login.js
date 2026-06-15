import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import { toast } from 'react-toastify';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import './Auth.css';

// ── Validators ────────────────────────────────────────────────
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/;

function validateLogin({ email, password }) {
  const e = {};
  if (!email.trim())              e.email    = 'Email is required.';
  else if (!EMAIL_RE.test(email)) e.email    = 'Invalid email format.';
  if (!password)                  e.password = 'Password is required.';
  else if (!PASSWORD_RE.test(password)) e.password = 'Password must contain letters and numbers (min 6 characters).';
  return e;
}

function validateRegister({ fullName, email, phone, password }) {
  const e = {};
  if (!fullName.trim())              e.fullName = 'Full name is required.';
  if (!email.trim())                 e.email    = 'Email is required.';
  else if (!EMAIL_RE.test(email))    e.email    = 'Invalid email format.';
  const PHONE_RE = /^[0-9]{10}$/;
  if (!phone.trim())                 e.phone    = 'Mobile number is required.';
  else if (!PHONE_RE.test(phone))    e.phone    = 'Mobile number must be exactly 10 digits.';
  if (!password)                     e.password = 'Password is required.';
  else if (password.length < 6)      e.password = 'Password must be at least 6 characters.';
  else if (!PASSWORD_RE.test(password)) e.password = 'Password must contain both letters and numbers.';
  return e;
}

// ── Component ─────────────────────────────────────────────────
function Login({ startOnRegister = false }) {
  const [isRegister, setIsRegister] = useState(startOnRegister);

  // Login state
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [loginErrors, setLoginErrors] = useState({});
  const [loginLoading, setLoginLoading] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register state
  const [formData, setFormData] = useState({
    fullName: '', email: '', phone: '', password: '', role: 'JOBSEEKER',
  });
  const [regErrors, setRegErrors] = useState({});
  const [regLoading, setRegLoading] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);

  const { login } = useAuth();
  const navigate  = useNavigate();

  // Clear errors for a field as the user types
  const clearLoginError  = (key) => setLoginErrors(prev => ({ ...prev, [key]: '' }));
  const clearRegError    = (key) => setRegErrors(prev  => ({ ...prev, [key]: '' }));

  // Switch panels — also reset errors
  const switchToRegister = () => { setLoginErrors({}); setIsRegister(true);  };
  const switchToLogin    = () => { setRegErrors({});   setIsRegister(false); };

  // ── Login submit ─────────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();
    const errs = validateLogin(credentials);
    if (Object.keys(errs).length) { setLoginErrors(errs); return; }

    setLoginLoading(true);
    try {
      const response = await authService.login(credentials);
      const { token, userId, email, fullName, role } = response.data;
      login({ userId, email, fullName, role }, token);
      toast.success('Login successful!');
      navigate('/');
    } catch (err) {
      const msg = err?.response?.data?.message || 'Invalid email or password.';
      toast.error(msg);
      setLoginErrors({ password: msg });
    } finally {
      setLoginLoading(false);
    }
  };

  // ── Register submit ──────────────────────────────────────────
  const handleRegister = async (e) => {
    e.preventDefault();
    const errs = validateRegister(formData);
    if (Object.keys(errs).length) { setRegErrors(errs); return; }

    setRegLoading(true);
    try {
      const response = await authService.register(formData);
      const { token, userId, email, fullName, role } = response.data;
      login({ userId, email, fullName, role }, token);
      toast.success('Account created! Welcome to HireBridge.');
      navigate('/');
    } catch (err) {
      const msg = err?.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(msg);
      setRegErrors({ email: msg });
    } finally {
      setRegLoading(false);
    }
  };

  // ── SVG logo (shared) ────────────────────────────────────────
  const BridgeLogo = ({ gradId }) => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6a11cb"/>
          <stop offset="100%" stopColor="#2575fc"/>
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="24" fill={`url(#${gradId})`}/>
      <rect x="13" y="12" width="4" height="14" rx="1.5" fill="white"/>
      <rect x="31" y="12" width="4" height="14" rx="1.5" fill="white"/>
      <path d="M13 17 Q24 9 35 17" stroke="white" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
      <rect x="10" y="26" width="28" height="3.5" rx="1.5" fill="white"/>
      <rect x="15" y="29.5" width="3" height="5" rx="1" fill="white"/>
      <rect x="30" y="29.5" width="3" height="5" rx="1" fill="white"/>
    </svg>
  );

  const OverlayLogo = () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="24" fill="rgba(255,255,255,0.15)"/>
      <rect x="13" y="12" width="4" height="14" rx="1.5" fill="white"/>
      <rect x="31" y="12" width="4" height="14" rx="1.5" fill="white"/>
      <path d="M13 17 Q24 9 35 17" stroke="white" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
      <rect x="10" y="26" width="28" height="3.5" rx="1.5" fill="white"/>
      <rect x="15" y="29.5" width="3" height="5" rx="1" fill="white"/>
      <rect x="30" y="29.5" width="3" height="5" rx="1" fill="white"/>
    </svg>
  );

  return (
    <div className="auth-page">
      <div className={`auth-wrapper ${isRegister ? 'active' : ''}`}>

        {/* ══ LOGIN PANEL ══════════════════════════════════════ */}
        <div className="auth-panel auth-panel--login">
          <div className="auth-form-box">
            <div className="auth-logo"><BridgeLogo gradId="lg1" /></div>
            <h2 className="auth-title">Welcome Back</h2>
            <p className="auth-subtitle">Login to your HireBridge account</p>

            <form onSubmit={handleLogin} className="auth-form" noValidate>

              <div className="auth-field">
                <input
                  type="email"
                  placeholder="Email address"
                  value={credentials.email}
                  onChange={e => { setCredentials({ ...credentials, email: e.target.value }); clearLoginError('email'); }}
                  className={loginErrors.email ? 'input-error' : ''}
                  autoComplete="email"
                />
                {loginErrors.email && <span className="field-error">{loginErrors.email}</span>}
              </div>

              <div className="auth-field">
                <div className="password-wrapper">
                  <input
                    type={showLoginPassword ? "text" : "password"}
                    placeholder="Password"
                    value={credentials.password}
                    onChange={e => { setCredentials({ ...credentials, password: e.target.value }); clearLoginError('password'); }}
                    className={loginErrors.password ? 'input-error' : ''}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    aria-label={showLoginPassword ? "Hide password" : "Show password"}
                    tabIndex="-1"
                  >
                    {showLoginPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {loginErrors.password && <span className="field-error">{loginErrors.password}</span>}
              </div>

              <button type="submit" className="auth-btn" disabled={loginLoading}>
                {loginLoading ? <><span className="auth-spinner" /> Logging in…</> : 'Login'}
              </button>
            </form>

            <p className="auth-switch">
              Don't have an account?{' '}
              <button className="auth-switch-btn" onClick={switchToRegister}>Sign Up</button>
            </p>
          </div>
        </div>

        {/* ══ REGISTER PANEL ═══════════════════════════════════ */}
        <div className="auth-panel auth-panel--register">
          <div className="auth-form-box">
            <div className="auth-logo"><BridgeLogo gradId="lg2" /></div>
            <h2 className="auth-title">Create Account</h2>
            <p className="auth-subtitle">Join HireBridge today</p>

            <form onSubmit={handleRegister} className="auth-form" noValidate>

              <div className="auth-field">
                <input
                  type="text"
                  placeholder="Full name"
                  value={formData.fullName}
                  onChange={e => { setFormData({ ...formData, fullName: e.target.value }); clearRegError('fullName'); }}
                  className={regErrors.fullName ? 'input-error' : ''}
                />
                {regErrors.fullName && <span className="field-error">{regErrors.fullName}</span>}
              </div>

              <div className="auth-field">
                <input
                  type="email"
                  placeholder="Email address"
                  value={formData.email}
                  onChange={e => { setFormData({ ...formData, email: e.target.value }); clearRegError('email'); }}
                  className={regErrors.email ? 'input-error' : ''}
                  autoComplete="email"
                />
                {regErrors.email && <span className="field-error">{regErrors.email}</span>}
              </div>

              <div className="auth-field">
                <input
                  type="tel"
                  placeholder="Mobile number (10 digits)"
                  value={formData.phone}
                  onChange={e => {
                    // allow only digits, cap at 10
                    const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setFormData({ ...formData, phone: val });
                    clearRegError('phone');
                  }}
                  className={regErrors.phone ? 'input-error' : ''}
                  maxLength="10"
                  pattern="[0-9]*"
                  inputMode="numeric"
                />
                {regErrors.phone && <span className="field-error">{regErrors.phone}</span>}
              </div>

              <div className="auth-field">
                <div className="password-wrapper">
                  <input
                    type={showRegPassword ? "text" : "password"}
                    placeholder="Password (min 6 characters)"
                    value={formData.password}
                    onChange={e => { setFormData({ ...formData, password: e.target.value }); clearRegError('password'); }}
                    className={regErrors.password ? 'input-error' : ''}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    aria-label={showRegPassword ? "Hide password" : "Show password"}
                    tabIndex="-1"
                  >
                    {showRegPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {regErrors.password && <span className="field-error">{regErrors.password}</span>}
                {/* Password requirements hint */}
                {!regErrors.password && formData.password && formData.password.length > 0 && (
                  <div className="pwd-requirements">
                    <span className={formData.password.length >= 6 ? 'req-met' : 'req-unmet'}>
                      {formData.password.length >= 6 ? '✓' : '○'} At least 6 characters
                    </span>
                    <span className={/[A-Za-z]/.test(formData.password) ? 'req-met' : 'req-unmet'}>
                      {/[A-Za-z]/.test(formData.password) ? '✓' : '○'} Contains letters
                    </span>
                    <span className={/\d/.test(formData.password) ? 'req-met' : 'req-unmet'}>
                      {/\d/.test(formData.password) ? '✓' : '○'} Contains numbers
                    </span>
                  </div>
                )}
                {/* Password strength bar */}
                {formData.password && (
                  <div className="pwd-strength">
                    <div
                      className={`pwd-bar ${
                        formData.password.length < 6  ? 'pwd-weak' :
                        formData.password.length < 10 ? 'pwd-medium' : 'pwd-strong'
                      }`}
                      style={{ width: `${Math.min(formData.password.length * 10, 100)}%` }}
                    />
                  </div>
                )}
              </div>

              <div className="auth-field">
                <select
                  value={formData.role}
                  onChange={e => setFormData({ ...formData, role: e.target.value })}
                >
                  <option value="JOBSEEKER">Job Seeker</option>
                  <option value="EMPLOYER">Employer</option>
                </select>
              </div>

              <button type="submit" className="auth-btn" disabled={regLoading}>
                {regLoading ? <><span className="auth-spinner" /> Creating account…</> : 'Sign Up'}
              </button>
            </form>

            <p className="auth-switch">
              Already have an account?{' '}
              <button className="auth-switch-btn" onClick={switchToLogin}>Login</button>
            </p>
          </div>
        </div>

        {/* ══ SLIDING OVERLAY ══════════════════════════════════ */}
        <div className="auth-overlay">
          <div className="auth-overlay-panel auth-overlay-panel--right">
            <div className="auth-overlay-logo"><OverlayLogo /><span>HireBridge</span></div>
            <h3>New here?</h3>
            <p>Sign up and start your journey.<br/>Bridging Talent with Opportunity.</p>
            <button className="auth-overlay-btn" onClick={switchToRegister}>Sign Up</button>
          </div>
          <div className="auth-overlay-panel auth-overlay-panel--left">
            <div className="auth-overlay-logo"><OverlayLogo /><span>HireBridge</span></div>
            <h3>Welcome back!</h3>
            <p>Already have an account?<br/>Login to continue your journey.</p>
            <button className="auth-overlay-btn" onClick={switchToLogin}>Login</button>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Login;
