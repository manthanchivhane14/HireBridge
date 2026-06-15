<%@ page language="java" contentType="text/html; charset=UTF-8" %>
<%@ page import="com.jobportal.dao.JobDAO, com.jobportal.model.Job, java.util.List" %>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>JobPortal - Find Your Dream Job</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css" rel="stylesheet">
  <link href="css/style.css" rel="stylesheet">
</head>
<body>
<% if (session == null) session = request.getSession(true); %>
<%@ include file="navbar.jsp" %>

<!-- Hero Section -->
<section class="hero-section text-white text-center py-5">
  <div class="container py-4">
    <h1 class="display-4 fw-bold mb-3">Find Your <span class="text-warning">Dream Job</span></h1>
    <p class="lead mb-4">Thousands of jobs from top companies. Start your career journey today.</p>
    <form action="jobs.jsp" method="get" class="row g-2 justify-content-center">
      <div class="col-md-4">
        <input type="text" name="keyword" class="form-control form-control-lg" placeholder="Job title, skills, company...">
      </div>
      <div class="col-md-3">
        <input type="text" name="location" class="form-control form-control-lg" placeholder="Location">
      </div>
      <div class="col-md-2">
        <button type="submit" class="btn btn-warning btn-lg w-100 fw-bold">
          <i class="bi bi-search me-1"></i>Search
        </button>
      </div>
    </form>
  </div>
</section>

<!-- Stats -->
<section class="bg-white py-4 shadow-sm">
  <div class="container">
    <div class="row text-center g-3">
      <div class="col-md-3">
        <div class="stat-card p-3 rounded-3">
          <h3 class="fw-bold text-primary mb-0">500+</h3>
          <p class="text-muted mb-0">Jobs Posted</p>
        </div>
      </div>
      <div class="col-md-3">
        <div class="stat-card p-3 rounded-3">
          <h3 class="fw-bold text-success mb-0">200+</h3>
          <p class="text-muted mb-0">Companies</p>
        </div>
      </div>
      <div class="col-md-3">
        <div class="stat-card p-3 rounded-3">
          <h3 class="fw-bold text-warning mb-0">1000+</h3>
          <p class="text-muted mb-0">Job Seekers</p>
        </div>
      </div>
      <div class="col-md-3">
        <div class="stat-card p-3 rounded-3">
          <h3 class="fw-bold text-danger mb-0">300+</h3>
          <p class="text-muted mb-0">Placements</p>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- Latest Jobs -->
<section class="py-5 bg-light">
  <div class="container">
    <h2 class="fw-bold mb-4 text-center">Latest Job Openings</h2>
    <%
      JobDAO jobDAO = new JobDAO();
      List<Job> jobs = jobDAO.getAllJobs();
      int count = 0;
    %>
    <div class="row g-4">
      <% for (Job job : jobs) {
           if (count++ >= 6) break; %>
      <div class="col-md-4">
        <div class="card job-card h-100 border-0 shadow-sm">
          <div class="card-body p-4">
            <div class="d-flex align-items-center mb-3">
              <div class="company-icon me-3">
                <i class="bi bi-building fs-4 text-primary"></i>
              </div>
              <div>
                <h6 class="fw-bold mb-0"><%= job.getCompany() %></h6>
                <small class="text-muted"><i class="bi bi-geo-alt me-1"></i><%= job.getLocation() %></small>
              </div>
            </div>
            <h5 class="card-title fw-bold"><%= job.getTitle() %></h5>
            <p class="text-muted small mb-3">
              <%= job.getDescription().length() > 80 ? job.getDescription().substring(0, 80) + "..." : job.getDescription() %>
            </p>
            <div class="d-flex justify-content-between align-items-center">
              <span class="badge bg-success-subtle text-success fw-semibold px-3 py-2">
                <i class="bi bi-currency-rupee"></i><%= job.getSalary() %>
              </span>
              <a href="jobs.jsp?jobId=<%= job.getJobId() %>" class="btn btn-outline-primary btn-sm">View Job</a>
            </div>
          </div>
        </div>
      </div>
      <% } %>
    </div>
    <div class="text-center mt-4">
      <a href="jobs.jsp" class="btn btn-primary btn-lg px-5">View All Jobs <i class="bi bi-arrow-right ms-1"></i></a>
    </div>
  </div>
</section>

<!-- CTA -->
<section class="py-5" style="background: linear-gradient(135deg,#667eea,#764ba2);">
  <div class="container text-center text-white">
    <h2 class="fw-bold mb-3">Ready to Get Started?</h2>
    <p class="lead mb-4">Join thousands of professionals finding their dream jobs.</p>
    <a href="register.jsp" class="btn btn-warning btn-lg fw-bold px-5 me-3">Register Now</a>
    <a href="jobs.jsp" class="btn btn-outline-light btn-lg px-5">Browse Jobs</a>
  </div>
</section>

<footer class="bg-dark text-white text-center py-3">
  <p class="mb-0">&copy; 2025 JobPortal. All rights reserved.</p>
</footer>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
