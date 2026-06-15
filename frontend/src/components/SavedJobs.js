import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { savedJobService } from '../services/api';
import { FaHeart, FaMapMarkerAlt, FaBriefcase } from 'react-icons/fa';
import { toast } from 'react-toastify';
import './SavedJobs.css';

function SavedJobs() {
  const [savedJobs, setSavedJobs] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchSavedJobs();
    }
  }, [user]);

  const fetchSavedJobs = async () => {
    try {
      const response = await savedJobService.getSavedJobs(user.userId);
      // API returns SavedJobDTO[] — flat shape: { id, jobId, jobTitle, companyName, ... }
      const data = Array.isArray(response.data) ? response.data : [];
      setSavedJobs(data.filter(Boolean));
    } catch (error) {
      console.error('Error fetching saved jobs:', error);
      toast.error('Failed to load saved jobs.');
    }
  };

  const handleUnsave = async (jobId) => {
    try {
      await savedJobService.unsaveJob(user.userId, jobId);
      toast.success('Job removed from saved');
      fetchSavedJobs();
    } catch (error) {
      toast.error('Failed to remove job');
    }
  };

  return (
    <div className="saved-jobs">
      <h1><FaHeart /> Saved Jobs</h1>
      {savedJobs.length === 0 ? (
        <div className="empty-state">
          <p>No saved jobs yet. Start saving jobs you're interested in!</p>
          <Link to="/" className="btn btn-primary">Browse Jobs</Link>
        </div>
      ) : (
        <div className="jobs-grid">
          {savedJobs.map((saved) => {
            if (!saved || !saved.jobId) return null;
            return (
              <div key={saved.id} className="job-card">
                <button
                  className="unsave-btn"
                  onClick={() => handleUnsave(saved.jobId)}
                >
                  <FaHeart />
                </button>
                <h3>{saved.jobTitle || 'Untitled Job'}</h3>
                <p className="company">{saved.companyName || 'Company'}</p>
                {saved.location && <p><FaMapMarkerAlt /> {saved.location}</p>}
                {saved.type     && <p><FaBriefcase /> {saved.type}</p>}
                <Link to={`/job/${saved.jobId}`} className="btn btn-primary">
                  View Details
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SavedJobs;
