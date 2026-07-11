import React, { useState, useContext } from 'react';
import { api } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { validateName, validateEmail, validatePassword, parseApiError } from '../utils/validators';
import './Login.css';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [passwordChecks, setPasswordChecks] = useState({});
  const [touched, setTouched] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const runFieldValidation = (field, value, allValues) => {
    if (field === 'name') return validateName(value);
    if (field === 'email') return validateEmail(value);
    if (field === 'password') {
      const { error, checks } = validatePassword(value);
      setPasswordChecks(checks);
      return error;
    }
    return '';
  };

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    const next = { ...form, [field]: value };
    setForm(next);
    if (field === 'password') {
     
      const { checks } = validatePassword(value);
      setPasswordChecks(checks);
    }
    if (touched[field]) {
      setErrors(prev => ({ ...prev, [field]: runFieldValidation(field, value, next) }));
    }
  };

  const handleBlur = (field) => () => {
    setTouched(prev => ({ ...prev, [field]: true }));
    setErrors(prev => ({ ...prev, [field]: runFieldValidation(field, form[field], form) }));
  };

  const handleSub = async (e) => {
    e.preventDefault();
    setFormError('');

    const nameErr = validateName(form.name);
    const emailErr = validateEmail(form.email);
    const { error: passErr, checks } = validatePassword(form.password);
    setPasswordChecks(checks);
    const nextErrors = { name: nameErr, email: emailErr, password: passErr };
    setErrors(nextErrors);
    setTouched({ name: true, email: true, password: true });

    if (nameErr || emailErr || passErr) return;

    setSubmitting(true);
    try {
      const res = await api.auth.register(form);
      login(res);
      navigate('/');
    } catch (err) {
      const { message, fieldErrors } = parseApiError(err);
      setFormError(message);
      if (Object.keys(fieldErrors).length) setErrors(prev => ({ ...prev, ...fieldErrors }));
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
          <blockquote>"Financial freedom is available to those who learn about it and work for it."</blockquote>
          <cite>— Robert Kiyosaki</cite>
        </div>

        <div className="auth-stats">
          <div className="auth-stat">
            <p className="auth-stat-value">Free</p>
            <p className="auth-stat-label">Always free to use</p>
          </div>
          <div className="auth-stat">
            <p className="auth-stat-value">📊</p>
            <p className="auth-stat-label">Rich analytics</p>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-header">
          <div className="auth-header-badge">✨ Get Started</div>
          <h2>Create your account</h2>
          <p>Join Ledgerly and take control of your finances today</p>
        </div>

        {formError && <div className="auth-form-error" role="alert">{formError}</div>}

        <form onSubmit={handleSub} className="auth-form" noValidate>
          <div className="auth-field">
            <label>Full name</label>
            <input
              type="text"
              placeholder="Your name"
              value={form.name}
              onChange={handleChange('name')}
              onBlur={handleBlur('name')}
              aria-invalid={!!errors.name}
            />
            {errors.name && <p className="field-error">{errors.name}</p>}
          </div>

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
              placeholder="Create a secure password"
              value={form.password}
              onChange={handleChange('password')}
              onBlur={handleBlur('password')}
              aria-invalid={!!errors.password}
            />
            {errors.password && <p className="field-error">{errors.password}</p>}
            <ul className="password-checklist">
              <li className={passwordChecks.length ? 'ok' : ''}>8–72 characters</li>
              <li className={passwordChecks.lower ? 'ok' : ''}>One lowercase letter</li>
              <li className={passwordChecks.upper ? 'ok' : ''}>One uppercase letter</li>
              <li className={passwordChecks.number ? 'ok' : ''}>One number</li>
              <li className={passwordChecks.special ? 'ok' : ''}>One special character</li>
            </ul>
          </div>

          <button type="submit" className="btn-auth" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create Account →'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>

    </div>
  );
};

export default Register;
