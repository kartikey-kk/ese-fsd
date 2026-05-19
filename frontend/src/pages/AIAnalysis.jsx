import React, { useState } from 'react';
import { analyzeComplaint } from '../api/complaints';
import './AIAnalysis.css';

const CATEGORIES = [
  'Water Supply', 'Electricity', 'Roads & Infrastructure',
  'Garbage & Sanitation', 'Public Safety', 'Healthcare',
  'Education', 'Transportation', 'Other',
];

const EXAMPLES = [
  { title: 'Water Leakage', description: 'Major water pipeline burst near main market area causing flooding on the road.', category: 'Water Supply', location: 'Ghaziabad' },
  { title: 'Power Outage', description: 'No electricity for 48 hours in residential area. Transformers making sparks.', category: 'Electricity', location: 'Noida' },
  { title: 'Garbage Not Collected', description: 'Garbage has not been collected from our street for 2 weeks. Causing unhygienic conditions.', category: 'Garbage & Sanitation', location: 'Delhi' },
  { title: 'Pothole on Main Road', description: 'Deep potholes on highway causing accidents. Two vehicles already damaged this week.', category: 'Roads & Infrastructure', location: 'Lucknow' },
];

const AIAnalysis = () => {
  const [form, setForm] = useState({ title: '', description: '', category: '', location: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.category) {
      setError('Please fill in Title, Description, and Category');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await analyzeComplaint(form);
      setResult(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'AI analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadExample = (ex) => {
    setForm(ex);
    setResult(null);
    setError('');
  };

  const getPriorityInfo = (priority) => {
    const map = {
      Critical: { icon: '🔴', color: '#ef4444', text: 'Critical — Immediate action required!' },
      High: { icon: '🟠', color: '#f97316', text: 'High — Urgent attention needed' },
      Medium: { icon: '🟡', color: '#f59e0b', text: 'Medium — Address within 3-5 days' },
      Low: { icon: '🟢', color: '#10b981', text: 'Low — Routine processing' },
    };
    return map[priority] || { icon: '⚪', color: '#64748b', text: 'Unknown' };
  };

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <h1>🤖 AI Complaint Analyzer</h1>
        <p>Enter complaint details to get instant AI-powered analysis — priority, department, summary, and auto-response.</p>
      </div>

      <div className="ai-page-layout">
        {/* Input Panel */}
        <div className="ai-input-section">
          {/* Quick Examples */}
          <div className="examples-bar">
            <span className="examples-label">Quick Examples:</span>
            {EXAMPLES.map((ex, i) => (
              <button
                key={i}
                className="btn btn-outline btn-sm example-btn"
                onClick={() => loadExample(ex)}
                id={`example-btn-${i}`}
              >
                {ex.title}
              </button>
            ))}
          </div>

          <div className="card">
            {error && <div className="alert alert-error"><span>⚠️</span> {error}</div>}

            <form id="ai-analysis-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="ai-title">Complaint Title *</label>
                <input
                  id="ai-title"
                  name="title"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Water Leakage Issue"
                  value={form.title}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="ai-description">Complaint Description *</label>
                <textarea
                  id="ai-description"
                  name="description"
                  className="form-control"
                  placeholder="Describe the issue in detail..."
                  value={form.description}
                  onChange={handleChange}
                  rows={5}
                />
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="ai-category">Category *</label>
                  <select
                    id="ai-category"
                    name="category"
                    className="form-control"
                    value={form.category}
                    onChange={handleChange}
                  >
                    <option value="">Select category...</option>
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="ai-location">Location</label>
                  <input
                    id="ai-location"
                    name="location"
                    type="text"
                    className="form-control"
                    placeholder="e.g. Ghaziabad"
                    value={form.location}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <button
                type="submit"
                id="analyze-btn"
                className="btn btn-primary btn-lg"
                disabled={loading}
                style={{ width: '100%' }}
              >
                {loading ? (
                  <><span className="spinner spinner-sm"></span> Analyzing with AI...</>
                ) : (
                  '🤖 Analyze with AI'
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Result Panel */}
        <div className="ai-results-section">
          {loading ? (
            <div className="card ai-loading">
              <div className="ai-loading-anim">
                <div className="pulse-ring"></div>
                <span>🤖</span>
              </div>
              <p>AI is analyzing your complaint...</p>
              <div className="loading-steps">
                <div className="step active">Detecting priority...</div>
                <div className="step">Identifying department...</div>
                <div className="step">Generating summary...</div>
                <div className="step">Creating response...</div>
              </div>
            </div>
          ) : result ? (
            <div className="ai-result-full fade-in">
              {/* Priority */}
              <div className={`priority-banner priority-${result.priority?.toLowerCase()}`}>
                <div className="priority-icon">{getPriorityInfo(result.priority).icon}</div>
                <div>
                  <div className="priority-label">Priority Level</div>
                  <div className="priority-value">{result.priority}</div>
                  <div className="priority-desc">{getPriorityInfo(result.priority).text}</div>
                </div>
                {result.source && (
                  <div className="ai-source-tag">
                    {result.source === 'openrouter'
                      ? `✨ OpenRouter${result.model ? ` · ${result.model.split('/').pop()}` : ''}`
                      : '⚙️ Rule Engine'}
                  </div>
                )}
              </div>

              {/* Department */}
              <div className="result-block card">
                <div className="result-block-icon">🏢</div>
                <div className="result-block-content">
                  <div className="result-block-label">Assigned Department</div>
                  <div className="result-block-value">{result.department}</div>
                </div>
              </div>

              {/* Summary */}
              <div className="result-block card">
                <div className="result-block-icon">📝</div>
                <div className="result-block-content">
                  <div className="result-block-label">AI Summary</div>
                  <div className="result-block-value">{result.summary}</div>
                </div>
              </div>

              {/* Auto Response */}
              <div className="card auto-response-card">
                <div className="auto-response-header">
                  <span>💬</span>
                  <div className="result-block-label">Auto-Generated Response to Citizen</div>
                </div>
                <p className="auto-response-text">{result.autoResponse}</p>
              </div>

              {result.analyzedAt && (
                <p className="analyzed-at">
                  Analyzed at: {new Date(result.analyzedAt).toLocaleString('en-IN')}
                </p>
              )}
            </div>
          ) : (
            <div className="card ai-empty-state">
              <div className="ai-empty-icon">🤖</div>
              <h3>AI Analysis Results</h3>
              <p>Submit complaint details on the left to receive AI-powered analysis.</p>
              <div className="ai-features-list">
                <div className="ai-feature-item">
                  <span>🎯</span>
                  <div>
                    <strong>Priority Detection</strong>
                    <p>Critical / High / Medium / Low classification</p>
                  </div>
                </div>
                <div className="ai-feature-item">
                  <span>🏢</span>
                  <div>
                    <strong>Department Routing</strong>
                    <p>Routes to correct government authority</p>
                  </div>
                </div>
                <div className="ai-feature-item">
                  <span>📝</span>
                  <div>
                    <strong>Smart Summary</strong>
                    <p>Concise complaint summarization</p>
                  </div>
                </div>
                <div className="ai-feature-item">
                  <span>💬</span>
                  <div>
                    <strong>Auto Response</strong>
                    <p>Professional citizen communication</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIAnalysis;
