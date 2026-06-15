import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { companyService, jobService, reviewService } from '../services/api';
import { FaBuilding, FaStar, FaMapMarkerAlt, FaGlobe } from 'react-icons/fa';
import './CompanyDetails.css';

function CompanyDetails() {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activeTab, setActiveTab] = useState('about');

  useEffect(() => {
    fetchCompanyDetails();
    fetchCompanyJobs();
    fetchCompanyReviews();
  }, [id]);

  const fetchCompanyDetails = async () => {
    try {
      const response = await companyService.getCompanyById(id);
      setCompany(response.data);
    } catch (error) {
      console.error('Error fetching company:', error);
    }
  };

  const fetchCompanyJobs = async () => {
    try {
      const response = await jobService.getJobsByCompany(id);
      setJobs(response.data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    }
  };

  const fetchCompanyReviews = async () => {
    try {
      const response = await reviewService.getCompanyReviews(id);
      setReviews(response.data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  if (!company) return <div className="loading">Loading...</div>;

  return (
    <div className="company-details">
      <div className="company-header">
        <div className="company-logo-large">
          {company.logo ? (
            <img src={company.logo} alt={company.name} />
          ) : (
            <FaBuilding size={60} />
          )}
        </div>
        <div className="company-info">
          <h1>{company.name}</h1>
          <p className="company-tagline">{company.industry}</p>
          <div className="company-meta">
            <span><FaMapMarkerAlt /> {company.location}</span>
            {company.website && (
              <a href={company.website} target="_blank" rel="noopener noreferrer">
                <FaGlobe /> Website
              </a>
            )}
            {company.rating && (
              <span><FaStar color="#f39c12" /> {company.rating.toFixed(1)}</span>
            )}
          </div>
        </div>
      </div>

      <div className="company-tabs">
        <button 
          className={activeTab === 'about' ? 'active' : ''}
          onClick={() => setActiveTab('about')}
        >
          About
        </button>
        <button 
          className={activeTab === 'jobs' ? 'active' : ''}
          onClick={() => setActiveTab('jobs')}
        >
          Jobs ({jobs.length})
        </button>
        <button 
          className={activeTab === 'reviews' ? 'active' : ''}
          onClick={() => setActiveTab('reviews')}
        >
          Reviews ({reviews.length})
        </button>
      </div>

      <div className="company-content">
        {activeTab === 'about' && (
          <div className="about-section">
            <h3>About {company.name}</h3>
            <p>{company.description}</p>
            <div className="company-stats">
              <div className="stat">
                <h4>Company Size</h4>
                <p>{company.companySize} employees</p>
              </div>
              <div className="stat">
                <h4>Founded</h4>
                <p>{company.foundedYear}</p>
              </div>
              <div className="stat">
                <h4>Industry</h4>
                <p>{company.industry}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'jobs' && (
          <div className="jobs-section">
            {jobs.length === 0 ? (
              <p>No active jobs at the moment.</p>
            ) : (
              <div className="jobs-list">
                {jobs.map((job) => (
                  <div key={job.id} className="job-item">
                    <h4>{job.title}</h4>
                    <p>{job.location} • {job.type}</p>
                    <Link to={`/job/${job.id}`} className="btn btn-primary">
                      View Details
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="reviews-section">
            {reviews.length === 0 ? (
              <p>No reviews yet.</p>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="review-card">
                  <div className="review-header">
                    <div className="review-rating">
                      <FaStar color="#f39c12" /> {review.rating}/5
                    </div>
                    <span className="review-date">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h4>{review.title}</h4>
                  <p>{review.review}</p>
                  {review.pros && (
                    <div className="review-pros">
                      <strong>Pros:</strong> {review.pros}
                    </div>
                  )}
                  {review.cons && (
                    <div className="review-cons">
                      <strong>Cons:</strong> {review.cons}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default CompanyDetails;
