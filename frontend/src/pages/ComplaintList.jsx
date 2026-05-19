import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getAllComplaints, searchByLocation, deleteComplaint } from '../api/complaints';
import { useAuth } from '../context/AuthContext';
import './ComplaintList.css';

const CATEGORIES = ['All', 'Water Supply', 'Electricity', 'Roads & Infrastructure', 'Garbage & Sanitation', 'Public Safety', 'Healthcare', 'Education', 'Transportation', 'Other'];
const STATUSES = ['All', 'Pending', 'In Progress', 'Resolved', 'Rejected'];

const ComplaintList = () => {
  const { isAdmin } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ category: 'All', status: 'All', location: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [locationQuery, setLocationQuery] = useState('');
  const [searching, setSearching] = useState(false);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (filters.category !== 'All') params.category = filters.category;
      if (filters.status !== 'All') params.status = filters.status;

      const res = await getAllComplaints(params);
      setComplaints(res.data.data);
      setTotalPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      setError('Failed to load complaints. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [filters.category, filters.status, page]);

  useEffect(() => {
    if (!locationQuery) {
      fetchComplaints();
    }
  }, [fetchComplaints, locationQuery]);

  const handleLocationSearch = async (e) => {
    e.preventDefault();
    if (!locationQuery.trim()) {
      fetchComplaints();
      return;
    }
    setSearching(true);
    setError('');
    try {
      const res = await searchByLocation(locationQuery.trim());
      setComplaints(res.data.data);
      setTotal(res.data.count);
      setTotalPages(1);
    } catch (err) {
      setError('Search failed. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  const handleClearSearch = () => {
    setLocationQuery('');
    setPage(1);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this complaint?')) return;
    try {
      await deleteComplaint(id);
      setComplaints((prev) => prev.filter((c) => c._id !== id));
      setTotal((prev) => prev - 1);
    } catch (err) {
      alert('Failed to delete complaint. Make sure you are logged in as admin.');
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      'Pending': 'badge-pending',
      'In Progress': 'badge-progress',
      'Resolved': 'badge-resolved',
      'Rejected': 'badge-rejected',
    };
    return `badge ${map[status] || 'badge-pending'}`;
  };

  const getPriorityBadge = (priority) => {
    if (!priority) return null;
    const map = { Critical: 'badge-critical', High: 'badge-high', Medium: 'badge-medium', Low: 'badge-low' };
    return `badge ${map[priority] || ''}`;
  };

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <h1>📋 Complaint List</h1>
        <p>Browse, filter, and manage all registered complaints ({total} total)</p>
      </div>

      {/* Filters & Search */}
      <div className="filters-bar card">
        <div className="filters-row">
          <div className="filter-group">
            <label className="form-label">Category</label>
            <select
              id="filter-category"
              className="form-control"
              value={filters.category}
              onChange={(e) => { setFilters((f) => ({ ...f, category: e.target.value })); setPage(1); }}
            >
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>

          <div className="filter-group">
            <label className="form-label">Status</label>
            <select
              id="filter-status"
              className="form-control"
              value={filters.status}
              onChange={(e) => { setFilters((f) => ({ ...f, status: e.target.value })); setPage(1); }}
            >
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>

          <form className="filter-group search-form" onSubmit={handleLocationSearch}>
            <label className="form-label">Search by Location</label>
            <div className="search-input-row">
              <input
                id="location-search"
                type="text"
                className="form-control"
                placeholder="e.g. Ghaziabad"
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-secondary btn-sm" id="search-btn" disabled={searching}>
                {searching ? '...' : '🔍'}
              </button>
              {locationQuery && (
                <button type="button" className="btn btn-outline btn-sm" onClick={handleClearSearch}>✕</button>
              )}
            </div>
          </form>

          <div className="filter-group actions-group">
            <label className="form-label">&nbsp;</label>
            <Link to="/register" className="btn btn-primary" id="new-complaint-btn">
              + New Complaint
            </Link>
          </div>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="loading-wrapper">
          <div className="spinner"></div>
          <p>Loading complaints...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error"><span>⚠️</span> {error}</div>
      ) : complaints.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <h3>No complaints found</h3>
          <p>Try adjusting your filters or <Link to="/register" style={{ color: 'var(--primary-light)' }}>register a new complaint</Link></p>
        </div>
      ) : (
        <>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>AI Priority</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c._id}>
                    <td className="id-col">#{c._id.slice(-6).toUpperCase()}</td>
                    <td className="title-col">
                      <Link to={`/complaints/${c._id}`} className="complaint-link">{c.title}</Link>
                    </td>
                    <td>{c.name}</td>
                    <td><span className="category-tag">{c.category}</span></td>
                    <td>📍 {c.location}</td>
                    <td>
                      {c.aiAnalysis?.priority ? (
                        <span className={getPriorityBadge(c.aiAnalysis.priority)}>
                          {c.aiAnalysis.priority}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>—</span>
                      )}
                    </td>
                    <td><span className={getStatusBadge(c.status)}>{c.status}</span></td>
                    <td className="date-col">
                      {new Date(c.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td>
                      <div className="row-actions">
                        <Link to={`/complaints/${c._id}`} className="btn btn-outline btn-sm">View</Link>
                        {isAdmin && (
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(c._id)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-outline btn-sm"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                ← Prev
              </button>
              <span className="page-info">Page {page} of {totalPages}</span>
              <button
                className="btn btn-outline btn-sm"
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ComplaintList;
