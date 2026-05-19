import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signup } from '../api/complaints';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

const Signup = () => {
  const { loginUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await signup(form);
      loginUser(res.data.user, res.data.token);
      navigate('/complaints');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="hero-orb orb-1"></div>
        <div className="hero-orb orb-2"></div>
      </div>

      <div className="auth-card card fade-in">
        <div className="auth-logo">⚡</div>
        <h1 className="auth-title">Create Account</h1>
        <p className="auth-subtitle">Join the Smart Complaint System</p>

        {error && <div className="alert alert-error"><span>⚠️</span> {error}</div>}

        <form id="signup-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="signup-name">Full Name</label>
            <input
              id="signup-name"
              name="name"
              type="text"
              className="form-control"
              placeholder="Rahul Kumar"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="signup-email">Email Address</label>
            <input
              id="signup-email"
              name="email"
              type="email"
              className="form-control"
              placeholder="your@email.com"
              value={form.email}
              onChange={handleChange}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              name="password"
              type="password"
              className="form-control"
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={handleChange}
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="signup-role">Role</label>
            <select
              id="signup-role"
              name="role"
              className="form-control"
              value={form.role}
              onChange={handleChange}
            >
              <option value="user">User (Citizen)</option>
              <option value="admin">Admin (Government Official)</option>
            </select>
          </div>

          <button
            type="submit"
            id="signup-submit-btn"
            className="btn btn-primary btn-lg"
            disabled={loading}
            style={{ width: '100%', marginTop: '0.5rem' }}
          >
            {loading ? <><span className="spinner spinner-sm"></span> Creating account...</> : '🚀 Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Already have an account? <Link to="/login">Sign In →</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
