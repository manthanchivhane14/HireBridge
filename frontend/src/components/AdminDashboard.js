import React, { useState, useEffect } from 'react';
import { adminService } from '../services/api';
import { FaUsers, FaBriefcase, FaFileAlt, FaTrash } from 'react-icons/fa';
import { toast } from 'react-toastify';
import './Dashboard.css';

function AdminDashboard() {
  const [tab, setTab]     = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs]   = useState([]);

  useEffect(() => { fetchOverview(); }, []);

  const fetchOverview = async () => {
    try {
      const res = await adminService.getDashboard();
      setStats(res.data);
    } catch { toast.error('Failed to load dashboard.'); }
  };

  const fetchUsers = async () => {
    try {
      const res = await adminService.getAllUsers();
      setUsers(res.data);
    } catch { toast.error('Failed to load users.'); }
  };

  const fetchJobs = async () => {
    try {
      const res = await adminService.getAllJobs();
      setJobs(res.data);
    } catch { toast.error('Failed to load jobs.'); }
  };

  const handleTabChange = (t) => {
    setTab(t);
    if (t === 'users' && users.length === 0) fetchUsers();
    if (t === 'jobs'  && jobs.length  === 0) fetchJobs();
  };

  const deleteJob = async (id) => {
    if (!window.confirm('Delete this job post?')) return;
    try {
      await adminService.deleteJob(id);
      setJobs(prev => prev.filter(j => j.id !== id));
      toast.success('Job deleted.');
    } catch { toast.error('Failed to delete job.'); }
  };

  return (
    <div className="dashboard">
      <h1>Admin Dashboard</h1>

      {stats && (
        <div className="stats-grid">
          {[
            { label:'Total Users',        val: stats.totalUsers,        color:'#667eea', icon:<FaUsers /> },
            { label:'Total Jobs',         val: stats.totalJobs,         color:'#27ae60', icon:<FaBriefcase /> },
            { label:'Total Applications', val: stats.totalApplications, color:'#f39c12', icon:<FaFileAlt /> },
            { label:'Pending',            val: stats.pendingApplications,color:'#e74c3c', icon:<FaFileAlt /> },
          ].map(({ label, val, color, icon }) => (
            <div key={label} className="stat-card">
              <div className="stat-icon" style={{ background: color }}>{icon}</div>
              <div className="stat-info"><h3>{val}</h3><p>{label}</p></div>
            </div>
          ))}
        </div>
      )}

      <div className="admin-tabs">
        {['overview','users','jobs'].map(t => (
          <button
            key={t}
            className={`tab-btn ${tab === t ? 'active' : ''}`}
            onClick={() => handleTabChange(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'overview' && stats && (
        <div className="dashboard-content">
          <div className="dashboard-section">
            <h2>Recent Jobs</h2>
            <table className="jobs-table">
              <thead><tr><th>Title</th><th>Company</th><th>Posted</th><th>Status</th></tr></thead>
              <tbody>
                {stats.recentJobs?.map(j => (
                  <tr key={j.id}>
                    <td>{j.title}</td>
                    <td>{j.companyName}</td>
                    <td>{j.postedDate ? new Date(j.postedDate).toLocaleDateString() : '-'}</td>
                    <td><span className={`status-badge ${j.status?.toLowerCase()}`}>{j.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="dashboard-section">
          <h2>All Users ({users.length})</h2>
          <table className="jobs-table">
            <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Active</th><th>Joined</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.fullName}</td>
                  <td>{u.email}</td>
                  <td><span className={`status-badge ${u.role?.toLowerCase()}`}>{u.role}</span></td>
                  <td>{u.active ? '✅' : '❌'}</td>
                  <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'jobs' && (
        <div className="dashboard-section">
          <h2>All Jobs ({jobs.length})</h2>
          <table className="jobs-table">
            <thead><tr><th>Title</th><th>Company</th><th>Location</th><th>Status</th><th>Apps</th><th>Action</th></tr></thead>
            <tbody>
              {jobs.map(j => (
                <tr key={j.id}>
                  <td>{j.title}</td>
                  <td>{j.companyName}</td>
                  <td>{j.location}</td>
                  <td><span className={`status-badge ${j.status?.toLowerCase()}`}>{j.status}</span></td>
                  <td>{j.applicationCount || 0}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteJob(j.id)}>
                      <FaTrash /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
