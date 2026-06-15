<%@ page language="java" contentType="text/html; charset=UTF-8" %>
<%@ page import="com.jobportal.dao.JobDAO, com.jobportal.model.Job, java.util.*" %>
<%
    JobDAO jobDAO = new JobDAO();
    String keyword  = request.getParameter("keyword")  != null ? request.getParameter("keyword").trim()  : "";
    String location = request.getParameter("location") != null ? request.getParameter("location").trim() : "";
    String jobIdParam = request.getParameter("jobId");
    Job selectedJob = null;
    if (jobIdParam != null) {
        try { selectedJob = jobDAO.getJobById(Integer.parseInt(jobIdParam)); } catch (Exception e) {}
    }
    List<Job> jobs = jobDAO.searchJobs(keyword, location);
    boolean loggedIn = (session != null && session.getAttribute("user") != null);
    String role = loggedIn ? (String) session.getAttribute("userRole") : "";
    int userId  = loggedIn ? (int) session.getAttribute("userId") : 0;
    com.jobportal.dao.ApplicationDAO appDAO = new com.jobportal.dao.ApplicationDAO();
%>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Browse Jobs - JobPortal</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css" rel="stylesheet">
  <link href="css/style.css" rel="stylesheet">
</head>
<body>
<%@ include file="navbar.jsp" %>

<!-- Search Bar -->
<div class="hero-section text-white py-4">
  <div class="container">
    <h2 class="fw-bold mb-3"><i class="bi bi-search me-2"></i>Browse Jobs</h2>
    <form method="get" class="row g-2">
      <div class="col-md-5">
        <input type="text" name="keyword" value="<%= keyword %>" class="form-control form-control-lg" placeholder="Job title, skills, company...">
      </div>
      <div class="col-md-4">
        <input type="text" name="location" value="<%= location %>" class="form-control form-control-lg" placeholder="Location">
      </div>
      <div class="col-md-3">
        <button type="submit" class="btn btn-warning btn-lg w-100 fw-bold"><i class="bi bi-search me-1"></i>Search</button>
      </div>
    </form>
  </div>
</div>

<div class="container py-5">
  <!-- Alert messages -->
  <% String msg = request.getParameter("msg"); String err = request.getParameter("error");
     if ("applied".equals(msg)) { %><div class="alert alert-success alert-dismissible fade show"><i class="bi bi-check-circle me-2"></i>Application submitted successfully!<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div><% }
     if ("alreadyapplied".equals(msg)) { %><div class="alert alert-warning alert-dismissible fade show"><i class="bi bi-exclamation-triangle me-2"></i>You have already applied for this job.<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div><% }
     if ("applyfailed".equals(err)) { %><div class="alert alert-danger alert-dismissible fade show"><i class="bi bi-x-circle me-2"></i>Failed to apply. Please try again.<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div><% } %>

  <% if (selectedJob != null) { %>
  <!-- Job Detail View -->
  <div class="row">
    <div class="col-lg-8 mx-auto">
      <div class="card border-0 shadow job-detail-card">
        <div class="card-body p-5">
          <a href="jobs.jsp" class="btn btn-outline-secondary btn-sm mb-4"><i class="bi bi-arrow-left me-1"></i>Back to Jobs</a>
          <div class="d-flex align-items-start mb-4">
            <div class="company-icon me-4"><i class="bi bi-building fs-2 text-primary"></i></div>
            <div>
              <h2 class="fw-bold mb-1"><%= selectedJob.getTitle() %></h2>
              <h5 class="text-muted mb-2"><%= selectedJob.getCompany() %></h5>
              <div class="d-flex flex-wrap gap-2">
                <span class="badge bg-light text-dark border"><i class="bi bi-geo-alt me-1"></i><%= selectedJob.getLocation() %></span>
                <span class="badge bg-success-subtle text-success"><i class="bi bi-currency-rupee"></i><%= selectedJob.getSalary() %></span>
              </div>
            </div>
          </div>
          <hr>
          <h5 class="fw-bold mb-3">Job Description</h5>
          <p class="text-muted lh-lg"><%= selectedJob.getDescription() %></p>
          <hr>
          <% if (loggedIn && "jobseeker".equals(role)) {
               boolean applied = appDAO.hasApplied(userId, selectedJob.getJobId()); %>
            <% if (applied) { %>
              <button class="btn btn-secondary btn-lg" disabled><i class="bi bi-check-circle me-2"></i>Already Applied</button>
            <% } else { %>
              <form action="applyjob" method="post">
                <input type="hidden" name="jobId" value="<%= selectedJob.getJobId() %>">
                <button type="submit" class="btn btn-primary btn-lg px-5"><i class="bi bi-send me-2"></i>Apply Now</button>
              </form>
            <% } %>
          <% } else if (!loggedIn) { %>
            <a href="login.jsp" class="btn btn-primary btn-lg px-5"><i class="bi bi-box-arrow-in-right me-2"></i>Login to Apply</a>
          <% } %>
        </div>
      </div>
    </div>
  </div>
  <% } else { %>
  <!-- Job List View -->
  <div class="d-flex justify-content-between align-items-center mb-4">
    <h5 class="fw-bold mb-0"><%= jobs.size() %> Jobs Found
      <% if (!keyword.isEmpty() || !location.isEmpty()) { %><small class="text-muted fw-normal"> for "<%= keyword %> <%= location %>"</small><% } %>
    </h5>
    <% if (!keyword.isEmpty() || !location.isEmpty()) { %>
      <a href="jobs.jsp" class="btn btn-outline-secondary btn-sm"><i class="bi bi-x me-1"></i>Clear Filters</a>
    <% } %>
  </div>
  <% if (jobs.isEmpty()) { %>
    <div class="text-center py-5 text-muted">
      <i class="bi bi-search fs-1 d-block mb-3"></i>
      <h5>No jobs found matching your criteria.</h5>
      <a href="jobs.jsp" class="btn btn-primary mt-2">View All Jobs</a>
    </div>
  <% } else { %>
  <div class="row g-4">
    <% for (Job job : jobs) {
         boolean applied = loggedIn && "jobseeker".equals(role) && appDAO.hasApplied(userId, job.getJobId()); %>
    <div class="col-md-6 col-lg-4">
      <div class="card job-card h-100 border-0 shadow-sm">
        <div class="card-body p-4">
          <div class="d-flex align-items-center mb-3">
            <div class="company-icon me-3"><i class="bi bi-building fs-4 text-primary"></i></div>
            <div>
              <h6 class="fw-bold mb-0"><%= job.getCompany() %></h6>
              <small class="text-muted"><i class="bi bi-geo-alt me-1"></i><%= job.getLocation() %></small>
            </div>
          </div>
          <h5 class="card-title fw-bold"><%= job.getTitle() %></h5>
          <p class="text-muted small mb-3">
            <%= job.getDescription().length() > 100 ? job.getDescription().substring(0,100) + "..." : job.getDescription() %>
          </p>
          <div class="d-flex justify-content-between align-items-center mt-auto">
            <span class="badge bg-success-subtle text-success fw-semibold px-3 py-2">
              <i class="bi bi-currency-rupee"></i><%= job.getSalary() %>
            </span>
            <div class="d-flex gap-2">
              <a href="jobs.jsp?jobId=<%= job.getJobId() %>" class="btn btn-outline-primary btn-sm">Details</a>
              <% if (loggedIn && "jobseeker".equals(role)) { %>
                <% if (applied) { %>
                  <button class="btn btn-secondary btn-sm" disabled>Applied</button>
                <% } else { %>
                  <form action="applyjob" method="post" class="d-inline">
                    <input type="hidden" name="jobId" value="<%= job.getJobId() %>">
                    <button type="submit" class="btn btn-primary btn-sm">Apply</button>
                  </form>
                <% } %>
              <% } else if (!loggedIn) { %>
                <a href="login.jsp" class="btn btn-primary btn-sm">Apply</a>
              <% } %>
            </div>
          </div>
        </div>
      </div>
    </div>
    <% } %>
  </div>
  <% } %>
  <% } %>
</div>

<footer class="bg-dark text-white text-center py-3 mt-5">
  <p class="mb-0">&copy; 2025 JobPortal. All rights reserved.</p>
</footer>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
