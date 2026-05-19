import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addComplaint, analyzeComplaint } from '../api/complaints';
import './RegisterComplaint.css';

const CATEGORIES = [
  'Water Supply',
  'Electricity',
  'Roads & Infrastructure',
  'Garbage & Sanitation',
  'Public Safety',
  'Healthcare',
  'Education',
  'Transportation',
  'Other',
];

const RegisterComplaint = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    title: '',
    description: '',
    category: '',
    location: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [apiError, setApiError] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [analyzingAI, setAnalyzingAI] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name || form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!form.email || !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Valid email required';
    if (!form.title || form.title.trim().length < 5) e.title = 'Title must be at least 5 characters';
    if (!form.description || form.description.trim().length < 10) e.description = 'Description too short (min 10 chars)';
    if (!form.category) e.category = 'Please select a category';
    if (!form.location || form.location.trim().length < 2) e.location = 'Location is required';
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setApiError('');

    try {
      const res = await addComplaint(form);
      const complaintId = res.data.data._id;
      setSuccess(res.data.data);

      // Auto run AI analysis
      setAnalyzingAI(true);
      try {
        const aiRes = await analyzeComplaint({
          title: form.title,
          description: form.description,
          category: form.category,
          location: form.location,
          complaintId,
        });
        setAiResult(aiRes.data.data);
      } catch (aiErr) {
        console.warn('AI analysis failed:', aiErr.message);
      } finally {
        setAnalyzingAI(false);
      }

      // Reset form
      setForm({ name: '', email: '', title: '', description: '', category: '', location: '' });
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit complaint. Please try again.';
      setApiError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const getPriorityClass = (priority) => {
    return `badge badge-${priority?.toLowerCase()}`;
  };

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <h1>✍️ Register Complaint</h1>
        <p>Fill out the form below to submit your complaint. AI will analyze it automatically.</p>
      </div>

      <div className="register-layout">
        {/* Form */}
        <div className="register-form-section">
          <div className="card">
            {apiError && (
              <div className="alert alert-error">
                <span>⚠️</span> {apiError}
              </div>
            )}

            {success && (
              <div className="alert alert-success">
                <span>✅</span> Complaint registered successfully! ID: <strong>{success._id}</strong>
              </div>
            )}

            <form id="complaint-form" onSubmit={handleSubmit} noValidate>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="name">Full Name *</label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    className={`form-control ${errors.name ? 'error' : ''}`}
                    placeholder="e.g. Rahul Kumar"
                    value={form.name}
                    onChange={handleChange}
                  />
                  {errors.name && <div className="form-error">⚠️ {errors.name}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="email">Email Address *</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className={`form-control ${errors.email ? 'error' : ''}`}
                    placeholder="e.g. rahul@gmail.com"
                    value={form.email}
                    onChange={handleChange}
                  />
                  {errors.email && <div className="form-error">⚠️ {errors.email}</div>}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="title">Complaint Title *</label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  className={`form-control ${errors.title ? 'error' : ''}`}
                  placeholder="e.g. Water Leakage Issue Near Market"
                  value={form.title}
                  onChange={handleChange}
                />
                {errors.title && <div className="form-error">⚠️ {errors.title}</div>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="description">Description *</label>
                <textarea
                  id="description"
                  name="description"
                  className={`form-control ${errors.description ? 'error' : ''}`}
                  placeholder="Describe the issue in detail..."
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                />
                {errors.description && <div className="form-error">⚠️ {errors.description}</div>}
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="category">Category *</label>
                  <select
                    id="category"
                    name="category"
                    className={`form-control ${errors.category ? 'error' : ''}`}
                    value={form.category}
                    onChange={handleChange}
                  >
                    <option value="">Select category...</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  {errors.category && <div className="form-error">⚠️ {errors.category}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="location">Location *</label>
                  <input
                    id="location"
                    name="location"
                    type="text"
                    className={`form-control ${errors.location ? 'error' : ''}`}
                    placeholder="e.g. Ghaziabad"
                    value={form.location}
                    onChange={handleChange}
                  />
                  {errors.location && <div className="form-error">⚠️ {errors.location}</div>}
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  id="submit-complaint-btn"
                  className="btn btn-primary btn-lg"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <span className="spinner spinner-sm"></span> Submitting...
                    </>
                  ) : (
                    '🚀 Submit Complaint'
                  )}
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => navigate('/complaints')}
                >
                  View All Complaints
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* AI Result Panel */}
        <div className="ai-panel">
          {analyzingAI ? (
            <div className="card">
              <div className="loading-wrapper">
                <div className="spinner"></div>
                <p>🤖 AI is analyzing your complaint...</p>
              </div>
            </div>
          ) : aiResult ? (
            <div className="ai-result-card fade-in">
              <div className="ai-result-header">
                <span className="ai-badge">🤖 AI Analysis</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                  {aiResult.source === 'openrouter' ? 'OpenRouter AI' : 'Rule Engine'}
                </span>
              </div>

              <div className="ai-field">
                <div className="ai-field-label">Priority Level</div>
                <div className="ai-field-value">
                  <span className={getPriorityClass(aiResult.priority)}>
                    {aiResult.priority === 'Critical' && '🔴'}
                    {aiResult.priority === 'High' && '🟠'}
                    {aiResult.priority === 'Medium' && '🟡'}
                    {aiResult.priority === 'Low' && '🟢'}
                    {' '}{aiResult.priority}
                  </span>
                </div>
              </div>

              <div className="ai-field">
                <div className="ai-field-label">Assigned Department</div>
                <div className="ai-field-value">🏢 {aiResult.department}</div>
              </div>

              <div className="ai-field">
                <div className="ai-field-label">AI Summary</div>
                <div className="ai-field-value">{aiResult.summary}</div>
              </div>

              <div className="ai-field">
                <div className="ai-field-label">Auto-Generated Response</div>
                <div className="ai-field-value auto-response">{aiResult.autoResponse}</div>
              </div>
            </div>
          ) : (
            <div className="card ai-placeholder">
              <div className="ai-placeholder-icon">🤖</div>
              <h3>AI Analysis</h3>
              <p>Submit your complaint and AI will automatically analyze priority, assign department, and generate a response.</p>
              <ul>
                <li>✅ Priority Detection</li>
                <li>✅ Department Routing</li>
                <li>✅ Smart Summarization</li>
                <li>✅ Auto Response</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RegisterComplaint;
