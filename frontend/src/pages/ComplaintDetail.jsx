import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getComplaintById, updateComplaintStatus, analyzeComplaint } from '../api/complaints';
import { useAuth } from '../context/AuthContext';
import './ComplaintDetail.css';

const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

const ComplaintDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [updating, setUpdating] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [analyzingAI, setAnalyzingAI] = useState(false);

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const res = await getComplaintById(id);
        const data = res.data.data;
        setComplaint(data);
        setSelectedStatus(data.status);
        if (data.aiAnalysis?.priority) {
          setAiResult(data.aiAnalysis);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Complaint not found');
      } finally {
        setLoading(false);
      }
    };
    fetchComplaint();
  }, [id]);

  const handleStatusUpdate = async () => {
    setUpdating(true);
    setUpdateSuccess('');
    try {
      const res = await updateComplaintStatus(id, selectedStatus);
      setComplaint(res.data.data);
      setUpdateSuccess('Status updated successfully!');
      setTimeout(() => setUpdateSuccess(''), 3000);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status. Please login as admin.');
    } finally {
      setUpdating(false);
    }
  };

  const handleRunAI = async () => {
    if (!complaint) return;
    setAnalyzingAI(true);
    try {
      const res = await analyzeComplaint({
        title: complaint.title,
        description: complaint.description,
        category: complaint.category,
        location: complaint.location,
        complaintId: complaint._id,
      });
      setAiResult(res.data.data);
      setComplaint((prev) => ({
        ...prev,
        aiAnalysis: {
          priority: res.data.data.priority,
          department: res.data.data.department,
          summary: res.data.data.summary,
          autoResponse: res.data.data.autoResponse,
          analyzedAt: res.data.data.analyzedAt,
        },
      }));
    } catch (err) {
      alert('AI analysis failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setAnalyzingAI(false);
    }
  };

  const getStatusBadge = (status) => {
    const map = { 'Pending': 'badge-pending', 'In Progress': 'badge-progress', 'Resolved': 'badge-resolved', 'Rejected': 'badge-rejected' };
    return `badge ${map[status] || 'badge-pending'}`;
  };

  const getPriorityBadge = (priority) => {
    const map = { Critical: 'badge-critical', High: 'badge-high', Medium: 'badge-medium', Low: 'badge-low' };
    return `badge ${map[priority] || 'badge-low'}`;
  };

  if (loading) return (
    <div className="page-wrapper">
      <div className="loading-wrapper"><div className="spinner"></div><p>Loading complaint...</p></div>
    </div>
  );

  if (error) return (
    <div className="page-wrapper">
      <div className="alert alert-error"><span>⚠️</span> {error}</div>
      <Link to="/complaints" className="btn btn-outline">← Back to List</Link>
    </div>
  );

  return (
    <div className="page-wrapper fade-in">
      <div className="detail-header">
        <button className="btn btn-outline btn-sm" onClick={() => navigate('/complaints')}>
          ← Back
        </button>
        <div className="detail-badges">
          <span className={getStatusBadge(complaint.status)}>{complaint.status}</span>
          {complaint.aiAnalysis?.priority && (
            <span className={getPriorityBadge(complaint.aiAnalysis.priority)}>
              🤖 {complaint.aiAnalysis.priority} Priority
            </span>
          )}
        </div>
      </div>

      <div className="detail-layout">
        {/* Main Info */}
        <div className="detail-main">
          <div className="card detail-card">
            <h1 className="complaint-title">{complaint.title}</h1>
            <div className="complaint-meta">
              <span>👤 {complaint.name}</span>
              <span>📧 {complaint.email}</span>
              <span>📍 {complaint.location}</span>
              <span>🗂️ {complaint.category}</span>
              <span>📅 {new Date(complaint.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
              <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-muted)' }}>ID: {complaint._id}</span>
            </div>

            <div className="complaint-description">
              <h3>Description</h3>
              <p>{complaint.description}</p>
            </div>
          </div>

          {/* Status Update (Admin Only) */}
          {isAdmin && (
            <div className="card status-update-card">
              <h3 className="section-title" style={{ fontSize: '1rem', marginBottom: '1rem' }}>
                🔄 Update Status
              </h3>
              {updateSuccess && (
                <div className="alert alert-success"><span>✅</span> {updateSuccess}</div>
              )}
              <div className="status-update-row">
                <select
                  id="status-select"
                  className="form-control"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <button
                  id="update-status-btn"
                  className="btn btn-primary"
                  onClick={handleStatusUpdate}
                  disabled={updating || selectedStatus === complaint.status}
                >
                  {updating ? <><span className="spinner spinner-sm"></span> Updating...</> : 'Update Status'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* AI Analysis Panel */}
        <div className="detail-sidebar">
          {analyzingAI ? (
            <div className="card">
              <div className="loading-wrapper">
                <div className="spinner"></div>
                <p>🤖 Analyzing with AI...</p>
              </div>
            </div>
          ) : aiResult ? (
            <div className="ai-result-card fade-in">
              <div className="ai-result-header">
                <span className="ai-badge">🤖 AI Analysis</span>
                {aiResult.analyzedAt && (
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                    {new Date(aiResult.analyzedAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                  </span>
                )}
              </div>

              <div className="ai-field">
                <div className="ai-field-label">Priority</div>
                <div className="ai-field-value">
                  <span className={getPriorityBadge(aiResult.priority)}>{aiResult.priority}</span>
                </div>
              </div>

              <div className="ai-field">
                <div className="ai-field-label">Department</div>
                <div className="ai-field-value">🏢 {aiResult.department}</div>
              </div>

              <div className="ai-field">
                <div className="ai-field-label">Summary</div>
                <div className="ai-field-value">{aiResult.summary}</div>
              </div>

              <div className="ai-field">
                <div className="ai-field-label">Auto Response</div>
                <div className="ai-field-value auto-response">{aiResult.autoResponse}</div>
              </div>

              <button
                className="btn btn-secondary btn-sm"
                style={{ width: '100%', marginTop: '0.5rem' }}
                onClick={handleRunAI}
                id="reanalyze-btn"
              >
                🔄 Re-analyze
              </button>
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🤖</div>
              <h3 style={{ marginBottom: '0.5rem' }}>AI Analysis</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
                Run AI analysis to get priority classification, department routing, and auto-response.
              </p>
              <button
                id="run-ai-btn"
                className="btn btn-primary"
                onClick={handleRunAI}
                style={{ width: '100%' }}
              >
                🤖 Run AI Analysis
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComplaintDetail;
