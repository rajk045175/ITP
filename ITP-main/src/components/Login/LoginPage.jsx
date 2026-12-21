import React, { useState, useRef, useEffect } from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Check,
  Loader2,
  LogIn,
  Users,
  Calendar,
  ArrowRight,
  UserPlus,
  User,
  ShieldCheck,
  GraduationCap,
} from 'lucide-react';
import { api, setAuthToken } from '../../services/api';
import ItpLogo from '../Brand/ItpLogo';
import './LoginPage.css';

const YEAR_QUICK_ACCOUNTS = [
  { email: 'firstyear@srit.edu', label: '1st Year', pass: 'Demo@123' },
  { email: 'secondyear@srit.edu', label: '2nd Year', pass: 'Demo@123' },
  { email: 'demo.student@srit.edu', label: '3rd Year', pass: 'Demo@123' },
  { email: 'fourthyear@srit.edu', label: '4th Year', pass: 'Demo@123' },
];

const ROLE_QUICK_ACCOUNTS = [
  { email: 'superadmin@itp.edu', label: 'Super Admin', pass: 'SuperAdmin@123' },
  { email: 'console@itp.edu', label: 'Console Mgr', pass: 'Console@123' },
  { email: 'admin@srit.edu', label: 'Admin', pass: 'Admin@123' },
  { email: 'faculty@srit.edu', label: 'Faculty', pass: 'Faculty@123' },
  { email: 'arjun.zoho@alumni.srit.edu', label: 'Alumni', pass: 'Alumni@123' },
];

export default function LoginPage({ onLoginSuccess }) {
  const [activeTab, setActiveTab] = useState('demo'); // 'signin' | 'register' | 'demo'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Registration fields
  const [regName, setRegName] = useState('');
  const [regRole, setRegRole] = useState('student');
  const [regYear, setRegYear] = useState('3');
  const [regDept, setRegDept] = useState('Computer Science & Engineering (CSE)');
  const [regNumber, setRegNumber] = useState('');
  const [regCompany, setRegCompany] = useState('');
  const [regJobTitle, setRegJobTitle] = useState('');
  const [regGradYear, setRegGradYear] = useState('2024');

  const [selectedDemoEmail, setSelectedDemoEmail] = useState('demo.student@srit.edu');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  async function performLogin(emailInput, passwordInput) {
    const trimmedEmail = (emailInput || '').trim().toLowerCase();
    if (!trimmedEmail || !passwordInput) {
      setErrorMessage('Please enter both email and password.');
      return;
    }

    setErrorMessage('');
    setIsLoading(true);
    try {
      const result = await api.login(trimmedEmail, passwordInput);
      setAuthToken(result.token);
      if (mountedRef.current) {
        onLoginSuccess(result);
      }
    } catch (err) {
      if (mountedRef.current) {
        setErrorMessage(err.message || 'Authentication failed. Please check your credentials.');
        setInfoMessage('');
      }
    } finally {
      if (mountedRef.current) setIsLoading(false);
    }
  }

  function handleManualSubmit(e) {
    e.preventDefault();
    performLogin(email, password);
  }

  async function handleRegisterSubmit(e) {
    e.preventDefault();
    if (!regName.trim() || !email.trim() || password.length < 6) {
      setErrorMessage('Full name, valid email, and password (min 6 chars) are required.');
      return;
    }
    setErrorMessage('');
    setIsLoading(true);
    try {
      const result = await api.register({
        name: regName.trim(),
        email: email.trim().toLowerCase(),
        password,
        role: regRole,
        academicYear: regRole === 'student' && regYear ? Number(regYear) : undefined,
        department: regDept,
        registerNumber: regNumber.trim() || undefined,
        company: regRole === 'alumni' ? regCompany.trim() : undefined,
        jobTitle: regRole === 'alumni' ? regJobTitle.trim() : undefined,
        graduationYear: regRole === 'alumni' ? Number(regGradYear) : undefined,
      });
      setAuthToken(result.token);
      if (mountedRef.current) {
        onLoginSuccess(result);
      }
    } catch (err) {
      if (mountedRef.current) {
        setErrorMessage(err.message || 'Registration failed.');
      }
    } finally {
      if (mountedRef.current) setIsLoading(false);
    }
  }

  function handleSwitchTab(tab) {
    setActiveTab(tab);
    setErrorMessage('');
    setInfoMessage('');
  }

  function handleEnterPortal() {
    const allAccounts = [...YEAR_QUICK_ACCOUNTS, ...ROLE_QUICK_ACCOUNTS];
    const account = allAccounts.find((a) => a.email === selectedDemoEmail);
    if (!account) {
      setErrorMessage('Please select an account to continue.');
      return;
    }
    setInfoMessage(`Signing in as ${account.label} (${account.email})...`);
    performLogin(account.email, account.pass);
  }

  return (
    <div className="login-viewport">
      <div className="login-card">
        {/* Left Panel: Corporate Dark Navy & Purple Branding */}
        <div className="login-left-panel">
          <div className="login-brand-content">
            <div className="login-brand-mark">
              <ItpLogo light />
            </div>

            <h1 className="login-brand-title">
              <span className="login-brand-title-primary">ITP</span>
              <span className="login-brand-title-accent"> Platform</span>
            </h1>

            <p className="login-brand-subtitle">Integrated Training Platform</p>

            <div className="login-brand-divider" aria-hidden="true" />

            <p className="login-brand-tagline">
              Learn. Practice. Build. Track. Upskill. Grow.
            </p>
          </div>
        </div>

        {/* Right Panel: Welcome Back + Tabs + Form / Auto Demo */}
        <div className="login-right-panel">
          <div className="login-form-container">
            <div className="login-heading-group">
              <h2 className="login-heading">
                {activeTab === 'register' ? 'Create Account' : 'Welcome Back'}
              </h2>
              <p className="login-subtitle">
                {activeTab === 'register'
                  ? 'Join ITP as a Student or Alumni Mentor'
                  : 'Sign in to access ITP (Integrated Training Platform)'}
              </p>
            </div>

            {/* Segmented Mode Tabs */}
            <div className="login-tabs login-tabs-three" role="tablist" aria-label="Authentication Mode">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'signin'}
                className={`login-tab-btn ${activeTab === 'signin' ? 'active' : ''}`}
                onClick={() => handleSwitchTab('signin')}
              >
                <LogIn size={15} strokeWidth={1.9} />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'register'}
                className={`login-tab-btn ${activeTab === 'register' ? 'active' : ''}`}
                onClick={() => handleSwitchTab('register')}
              >
                <UserPlus size={15} strokeWidth={1.9} />
                <span>Register</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'demo'}
                className={`login-tab-btn ${activeTab === 'demo' ? 'active' : ''}`}
                onClick={() => handleSwitchTab('demo')}
              >
                <Users size={15} strokeWidth={1.9} />
                <span>Quick Demo</span>
              </button>
            </div>

            {errorMessage && (
              <div className="login-feedback error" role="alert">
                {errorMessage}
              </div>
            )}

            {infoMessage && (
              <div className="login-feedback info" role="status">
                {infoMessage}
              </div>
            )}

            {activeTab === 'demo' ? (
              <div className="login-demo-panel" role="tabpanel" aria-label="Quick Demo Login">
                <div className="login-year-section">
                  <span className="login-year-heading">Student Portals (Academic Year)</span>
                  <div className="login-year-grid" role="radiogroup" aria-label="Academic Year">
                    {YEAR_QUICK_ACCOUNTS.map((acc) => {
                      const isSelected = selectedDemoEmail === acc.email;
                      return (
                        <button
                          key={acc.email}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          disabled={isLoading}
                          className={`login-year-card ${isSelected ? 'selected' : ''}`}
                          onClick={() => {
                            setSelectedDemoEmail(acc.email);
                            setErrorMessage('');
                          }}
                        >
                          <Calendar
                            size={19}
                            strokeWidth={1.75}
                            className="login-year-icon"
                            aria-hidden="true"
                          />
                          <span className="login-year-label">{acc.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="login-year-section">
                  <span className="login-year-heading">Faculty, Admin &amp; Alumni Portals</span>
                  <div className="login-role-grid" role="radiogroup" aria-label="Portal Role">
                    {ROLE_QUICK_ACCOUNTS.map((acc) => {
                      const isSelected = selectedDemoEmail === acc.email;
                      const Icon =
                        acc.label === 'Admin'
                          ? ShieldCheck
                          : acc.label === 'Alumni'
                          ? GraduationCap
                          : Users;
                      return (
                        <button
                          key={acc.email}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          disabled={isLoading}
                          className={`login-year-card login-role-card ${isSelected ? 'selected' : ''}`}
                          onClick={() => {
                            setSelectedDemoEmail(acc.email);
                            setErrorMessage('');
                          }}
                        >
                          <Icon size={18} strokeWidth={1.8} className="login-year-icon" />
                          <span className="login-year-label">{acc.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  className="login-portal-btn"
                  disabled={isLoading}
                  onClick={handleEnterPortal}
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={17} className="login-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Enter Portal</span>
                      <ArrowRight size={17} strokeWidth={2} />
                    </>
                  )}
                </button>
              </div>
            ) : activeTab === 'register' ? (
              <form className="login-form" onSubmit={handleRegisterSubmit} noValidate>
                <div className="login-field-row">
                  <div className="login-field-group">
                    <label htmlFor="reg-name" className="login-field-label">
                      Full Name
                    </label>
                    <div className="login-input-wrap">
                      <span className="login-input-icon" aria-hidden="true">
                        <User size={15} />
                      </span>
                      <input
                        id="reg-name"
                        type="text"
                        className="login-input"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Your full name"
                        required
                      />
                    </div>
                  </div>
                  <div className="login-field-group">
                    <label htmlFor="reg-role" className="login-field-label">
                      Account Type
                    </label>
                    <select
                      id="reg-role"
                      className="login-select"
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value)}
                    >
                      <option value="student">Student</option>
                      <option value="alumni">Alumni Mentor</option>
                    </select>
                  </div>
                </div>

                <div className="login-field-group">
                  <label htmlFor="reg-email" className="login-field-label">
                    Email
                  </label>
                  <div className="login-input-wrap">
                    <span className="login-input-icon" aria-hidden="true">
                      <Mail size={15} />
                    </span>
                    <input
                      id="reg-email"
                      type="email"
                      className="login-input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@srit.edu"
                      required
                    />
                  </div>
                </div>

                {regRole === 'student' ? (
                  <div className="login-field-row">
                    <div className="login-field-group">
                      <label htmlFor="reg-year" className="login-field-label">
                        Academic Year
                      </label>
                      <select
                        id="reg-year"
                        className="login-select"
                        value={regYear}
                        onChange={(e) => setRegYear(e.target.value)}
                      >
                        <option value="">Select Year Later</option>
                        <option value="1">First Year (Learn &amp; Explore)</option>
                        <option value="2">Second Year (Practise &amp; Develop)</option>
                        <option value="3">Third Year (Prepare for Companies)</option>
                        <option value="4">Fourth Year (Attend Interviews &amp; Get Placed)</option>
                      </select>
                    </div>
                    <div className="login-field-group">
                      <label htmlFor="reg-num" className="login-field-label">
                        Register Number
                      </label>
                      <div className="login-input-wrap">
                        <input
                          id="reg-num"
                          type="text"
                          className="login-input"
                          value={regNumber}
                          onChange={(e) => setRegNumber(e.target.value)}
                          placeholder="e.g. 23110412"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="login-field-row">
                    <div className="login-field-group">
                      <label htmlFor="reg-comp" className="login-field-label">
                        Current Company
                      </label>
                      <div className="login-input-wrap">
                        <input
                          id="reg-comp"
                          type="text"
                          className="login-input"
                          value={regCompany}
                          onChange={(e) => setRegCompany(e.target.value)}
                          placeholder="e.g. Zoho"
                        />
                      </div>
                    </div>
                    <div className="login-field-group">
                      <label htmlFor="reg-grad" className="login-field-label">
                        Graduation Year
                      </label>
                      <div className="login-input-wrap">
                        <input
                          id="reg-grad"
                          type="number"
                          className="login-input"
                          value={regGradYear}
                          onChange={(e) => setRegGradYear(e.target.value)}
                          placeholder="2024"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {regRole === 'alumni' && (
                  <div className="login-field-group">
                    <label htmlFor="reg-job" className="login-field-label">
                      Job Title
                    </label>
                    <div className="login-input-wrap">
                      <input
                        id="reg-job"
                        type="text"
                        className="login-input"
                        value={regJobTitle}
                        onChange={(e) => setRegJobTitle(e.target.value)}
                        placeholder="e.g. Software Engineer"
                      />
                    </div>
                  </div>
                )}

                <div className="login-field-group">
                  <label htmlFor="reg-dept" className="login-field-label">
                    Department
                  </label>
                  <select
                    id="reg-dept"
                    className="login-select"
                    value={regDept}
                    onChange={(e) => setRegDept(e.target.value)}
                  >
                    <option value="Computer Science & Engineering (CSE)">
                      Computer Science &amp; Engineering (CSE)
                    </option>
                    <option value="Information Technology (IT)">Information Technology (IT)</option>
                    <option value="Electronics & Communication (ECE)">
                      Electronics &amp; Communication (ECE)
                    </option>
                    <option value="Electrical & Electronics (EEE)">
                      Electrical &amp; Electronics (EEE)
                    </option>
                  </select>
                </div>

                <div className="login-field-group">
                  <label htmlFor="reg-pass" className="login-field-label">
                    Password
                  </label>
                  <div className="login-input-wrap">
                    <span className="login-input-icon" aria-hidden="true">
                      <Lock size={15} />
                    </span>
                    <input
                      id="reg-pass"
                      type={showPassword ? 'text' : 'password'}
                      className="login-input"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="login-submit-btn" disabled={isLoading}>
                  {isLoading ? 'Creating Account...' : 'Create ITP Account'}
                </button>
              </form>
            ) : (
              <form
                className="login-form"
                onSubmit={handleManualSubmit}
                noValidate
                role="tabpanel"
                aria-label="Sign In Form"
              >
                <div className="login-field-group">
                  <label htmlFor="login-email" className="login-field-label">
                    Email
                  </label>
                  <div className="login-input-wrap">
                    <span className="login-input-icon" aria-hidden="true">
                      <Mail size={16} strokeWidth={1.9} />
                    </span>
                    <input
                      id="login-email"
                      type="email"
                      className="login-input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. demo.student@srit.edu"
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div className="login-field-group">
                  <label htmlFor="login-password" className="login-field-label">
                    Password
                  </label>
                  <div className="login-input-wrap">
                    <span className="login-input-icon" aria-hidden="true">
                      <Lock size={16} strokeWidth={1.9} />
                    </span>
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      className="login-input"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="login-eye-btn"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="login-options-row">
                  <label className="login-checkbox-label">
                    <input
                      type="checkbox"
                      className="login-checkbox-native"
                      checked={showPassword}
                      onChange={(e) => setShowPassword(e.target.checked)}
                    />
                    <span
                      className={`login-checkbox-box ${showPassword ? 'checked' : ''}`}
                      aria-hidden="true"
                    >
                      {showPassword && <Check size={12} strokeWidth={3} />}
                    </span>
                    <span>Show Password</span>
                  </label>

                  <span className="login-demo-hint-inline">
                    Demo: Demo@123 / Faculty@123 / Admin@123
                  </span>
                </div>

                <button type="submit" className="login-submit-btn" disabled={isLoading}>
                  {isLoading ? 'Signing In...' : 'Sign In'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
