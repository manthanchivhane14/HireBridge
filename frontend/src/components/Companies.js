import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { companyService } from '../services/api';
import { FaBuilding, FaStar, FaMapMarkerAlt } from 'react-icons/fa';
import './Companies.css';

function Companies() {
  const [companies, setCompanies] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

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

  const handleSearch = async (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      try {
        const response = await companyService.searchCompanies(searchTerm);
        setCompanies(response.data);
      } catch (error) {
        console.error('Error searching companies:', error);
      }
    } else {
      fetchCompanies();
    }
  };

  return (
    <div className="companies-page">
      <h1><FaBuilding /> Top Companies</h1>
      
      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          placeholder="Search companies..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      <div className="companies-grid">
        {companies.map((company) => (
          <Link to={`/company/${company.id}`} key={company.id} className="company-card">
            <div className="company-logo">
              {company.logo ? (
                <img src={company.logo} alt={company.name} />
              ) : (
                <FaBuilding size={40} />
              )}
            </div>
            <h3>{company.name}</h3>
            <p className="company-industry">{company.industry}</p>
            <p className="company-location">
              <FaMapMarkerAlt /> {company.location}
            </p>
            {company.rating && (
              <div className="company-rating">
                <FaStar color="#f39c12" /> {company.rating.toFixed(1)}
                <span>({company.reviewCount} reviews)</span>
              </div>
            )}
            <p className="company-size">{company.companySize} employees</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Companies;
