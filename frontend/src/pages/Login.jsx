import React, { useState, useContext } from 'react';
import { api } from "../services/api";
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { validateEmail, validateLoginPassword, parseApiError } from '../utils/validators';
import './Login.css';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const runFieldValidation = (field, value) => {
    if (field === 'email') return validateEmail(value);
    if (field === 'password') return validateLoginPassword(value);
    return '';
  };

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm(prev => ({ ...prev, [field]: value }));
    if (touched[field]) {
      setErrors(prev => ({ ...prev, [field]: runFieldValidation(field, value) }));
    }
  };

  const handleBlur = (field) => () => {
    setTouched(prev => ({ ...prev, [field]: true }));
    setErrors(prev => ({ ...prev, [field]: runFieldValidation(field, form[field]) }));
  };

  const handleSub = async (e) => {
    e.preventDefault();
    setFormError('');

    const emailErr = validateEmail(form.email);
    const passErr = validateLoginPassword(form.password);
    setErrors({ email: emailErr, password: passErr });
    setTouched({ email: true, password: true });
    if (emailErr || passErr) return;

    setSubmitting(true);
    try {
      const res = await api.auth.login(form);
      login(res);
      navigate('/');
    } catch (err) {
      const { message } = parseApiError(err);
      // 423 = account locked, 401 = invalid credentials, 429 = rate limited —
      
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">

      
      <div className="auth-left">
        <div className="auth-brand">
          <h2 className="auth-brand-logo">💰 Ledger<span>ly</span></h2>
          <p className="auth-brand-tagline">Smart personal finance tracking</p>
        </div>

        <div className="auth-left-quote">
          <blockquote>"A budget is telling your money where to go instead of wondering where it went."</blockquote>
          <cite>— Dave Ramsey</cite>
        </div>

        <div className="auth-stats">
          <div className="auth-stat">
            <p className="auth-stat-value">100%</p>
            <p className="auth-stat-label">Secure & private</p>
          </div>
          <div className="auth-stat">
            <p className="auth-stat-value">∞</p>
            <p className="auth-stat-label">Transactions logged</p>
          </div>
        </div>
      </div>

      
      <div className="auth-right">
        <div className="auth-header">
          <div className="auth-header-badge">🔐 Secure Login</div>
          <h2>Welcome back</h2>
          <p>Sign in to continue managing your finances</p>
        </div>

        {formError && <div className="auth-form-error" role="alert">{formError}</div>}

        <form onSubmit={handleSub} className="auth-form" noValidate>
          <div className="auth-field">
            <label>Email address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange('email')}
              onBlur={handleBlur('email')}
              aria-invalid={!!errors.email}
            />
            {errors.email && <p className="field-error">{errors.email}</p>}
          </div>

          <div className="auth-field">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange('password')}
              onBlur={handleBlur('password')}
              aria-invalid={!!errors.password}
            />
            {errors.password && <p className="field-error">{errors.password}</p>}
          </div>

          <button type="submit" className="btn-auth" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign In →'}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account? <Link to="/register">Create one free</Link>
        </p>
      </div>

    </div>
  );
};

export default Login;
