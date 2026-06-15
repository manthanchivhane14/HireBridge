import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jobService, companyService } from '../services/api';
import { toast } from 'react-toastify';
import './PostJob.css';

function PostJob() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [job, setJob] = useState({
    title: '',
    companyId: '',
    location: '',
    type: 'Full-time',
    description: '',
    requirements: '',
    responsibilities: '',
    minSalary: '',
    maxSalary: '',
    experienceMin: '',
    experienceMax: '',
    skills: '',
    education: '',
    industry: 'Technology',
    openings: 1,
    workMode: 'On-site'
  });

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const response = await companyService.getAllCompanies();
      setCompanies(response.data);
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
  };

  const handleInputChange = (e) => {
    setJob({
      ...job,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const jobData = {
        ...job,
        company: { id: parseInt(job.companyId) },
        postedBy: user?.userId,
        status: 'ACTIVE'
      };
      await jobService.createJob(jobData);
      toast.success('Job posted successfully!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Error posting job:', error);
      toast.error('Failed to post job');
    }
  };

  return (
    <div className="post-job">
      <h1>Post a New Job</h1>
      <form onSubmit={handleSubmit} className="job-form">
        <div className="form-group">
          <label>Job Title *</label>
          <input
            type="text"
            name="title"
            value={job.title}
            onChange={handleInputChange}
            placeholder="e.g., Senior Full Stack Developer"
            required
          />
        </div>
        <div className="form-group">
          <label>Company *</label>
          <select 
            name="companyId" 
            value={job.companyId} 
            onChange={handleInputChange}
            required
          >
            <option value="">Select a company</option>
            {companies.map(company => (
              <option key={company.id} value={company.id}>{company.name}</option>
            ))}
          </select>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label>Location *</label>
            <input
              type="text"
              name="location"
              value={job.location}
              onChange={handleInputChange}
              placeholder="e.g., San Francisco, CA"
              required
            />
          </div>
          <div className="form-group">
            <label>Work Mode *</label>
            <select name="workMode" value={job.workMode} onChange={handleInputChange}>
              <option value="On-site">On-site</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Job Type *</label>
            <select name="type" value={job.type} onChange={handleInputChange}>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Internship">Internship</option>
            </select>
          </div>
          <div className="form-group">
            <label>Number of Openings *</label>
            <input
              type="number"
              name="openings"
              value={job.openings}
              onChange={handleInputChange}
              min="1"
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Min Salary *</label>
            <input
              type="text"
              name="minSalary"
              value={job.minSalary}
              onChange={handleInputChange}
              placeholder="e.g., $80,000"
              required
            />
          </div>
          <div className="form-group">
            <label>Max Salary *</label>
            <input
              type="text"
              name="maxSalary"
              value={job.maxSalary}
              onChange={handleInputChange}
              placeholder="e.g., $120,000"
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Min Experience (years) *</label>
            <input
              type="text"
              name="experienceMin"
              value={job.experienceMin}
              onChange={handleInputChange}
              placeholder="e.g., 3"
              required
            />
          </div>
          <div className="form-group">
            <label>Max Experience (years) *</label>
            <input
              type="text"
              name="experienceMax"
              value={job.experienceMax}
              onChange={handleInputChange}
              placeholder="e.g., 6"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Skills Required (comma separated) *</label>
          <input
            type="text"
            name="skills"
            value={job.skills}
            onChange={handleInputChange}
            placeholder="e.g., React, Node.js, MongoDB"
            required
          />
        </div>

        <div className="form-group">
          <label>Education Required *</label>
          <input
            type="text"
            name="education"
            value={job.education}
            onChange={handleInputChange}
            placeholder="e.g., Bachelor's in Computer Science"
            required
          />
        </div>

        <div className="form-group">
          <label>Industry *</label>
          <select name="industry" value={job.industry} onChange={handleInputChange}>
            <option value="Technology">Technology</option>
            <option value="Finance">Finance</option>
            <option value="Healthcare">Healthcare</option>
            <option value="Education">Education</option>
            <option value="Retail">Retail</option>
            <option value="Manufacturing">Manufacturing</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="form-group">
          <label>Job Description *</label>
          <textarea
            name="description"
            value={job.description}
            onChange={handleInputChange}
            placeholder="Describe the role and what the candidate will be doing..."
            rows="4"
            required
          />
        </div>

        <div className="form-group">
          <label>Requirements *</label>
          <textarea
            name="requirements"
            value={job.requirements}
            onChange={handleInputChange}
            placeholder="List the key requirements and qualifications..."
            rows="3"
            required
          />
        </div>

        <div className="form-group">
          <label>Responsibilities *</label>
          <textarea
            name="responsibilities"
            value={job.responsibilities}
            onChange={handleInputChange}
            placeholder="List the main responsibilities..."
            rows="3"
            required
          />
        </div>

        <button type="submit" className="btn btn-success btn-block">Post Job</button>
      </form>
    </div>
  );
}

export default PostJob;
