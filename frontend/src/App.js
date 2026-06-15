import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from './components/Navbar';
import JobList from './components/JobList';
import JobDetails from './components/JobDetails';
import PostJob from './components/PostJob';
import Applications from './components/Applications';
import Login from './components/Login';
import Register from './components/Register';
import Profile from './components/Profile';
import SavedJobs from './components/SavedJobs';
import Companies from './components/Companies';
import CompanyDetails from './components/CompanyDetails';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import ResumeUpload from './components/ResumeUpload';
import ProfileSettings from './components/ProfileSettings';
import Footer from './components/Footer';
import './App.css';

function App() {
  return (
    <ThemeProvider>
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <div className="app-inner">
            <div className="container">
              <Routes>
                <Route path="/" element={<JobList />} />
                <Route path="/job/:id" element={<JobDetails />} />
                <Route path="/post-job" element={<PostJob />} />
                <Route path="/applications" element={<Applications />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/saved-jobs" element={<SavedJobs />} />
                <Route path="/companies" element={<Companies />} />
                <Route path="/company/:id" element={<CompanyDetails />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/upload-resume" element={<ResumeUpload />} />
                <Route path="/profile-settings" element={<ProfileSettings />} />
              </Routes>
            </div>
          </div>
          <Footer />
          <ToastContainer position="top-right" autoClose={3000} />
        </div>
      </Router>
    </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
