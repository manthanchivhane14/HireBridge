<%@ page language="java" contentType="text/html; charset=UTF-8" %>
<%@ page import="com.jobportal.dao.*, com.jobportal.model.*, java.util.*" %>
<%
    if (session == null || session.getAttribute("user") == null) {
        response.sendRedirect("login.jsp");
        return;
    }
    String role = (String) session.getAttribute("userRole");
    int userId  = (int) session.getAttribute("userId");
    String userName = (String) session.getAttribute("userName");

    JobDAO jobDAO = new JobDAO();
    ApplicationDAO appDAO = new ApplicationDAO();
    List<Job> allJobs = jobDAO.getAllJobs();
%>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Dashboard - JobPortal</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css" rel="stylesheet">
  <link href="css/style.css" rel="stylesheet">
</head>
<body>
<%@ include file="navbar.jsp" %>

<div class="container py-5">
  <div class="d-flex align-items-center mb-4">
    <div class="avatar-circle me-3"><i class="bi bi-person-fill fs-3 text-white"></i></div>
    <div>
      <h3 class="fw-bold mb-0">Welcome back, <%= userName %></h3>
      <span class="badge bg-primary text-capitalize"><%= role %></span>
    </div>
  </div>

  <!-- ===== JOBSEEKER DASHBOARD ===== -->
  <% if ("jobseeker".equals(role)) {
       List<Application> myApps = appDAO.getApplicationsByUser(userId); %>

  <div class="row g-4 mb-4">
    <div class="col-md-4">
      <div class="card stat-card border-0 shadow-sm text-center p-4">
        <i class="bi bi-file-earmark-text fs-1 text-primary mb-2"></i>
        <h2 class="fw-bold"><%= myApps.size() %></h2>
        <p class="text-muted mb-0">Applications Sent</p>
      </div>
    </div>
    <div class="col-md-4">
      <div class="card stat-card border-0 shadow-sm text-center p-4">
        <i class="bi bi-briefcase fs-1 text-success mb-2"></i>
        <h2 class="fw-bold"><%= allJobs.size() %></h2>
        <p class="text-muted mb-0">Jobs Available</p>
      </div>
    </div>
    <div class="col-md-4">
      <div class="card stat-card border-0 shadow-sm text-center p-4">
        <i class="bi bi-check-circle fs-1 text-warning mb-2"></i>
        <h2 class="fw-bold">
          <% int accepted = 0; for (Application a : myApps) if ("accepted".equals(a.getStatus())) accepted++; %>
          <%= accepted %>
        </h2>
        <p class="text-muted mb-0">Accepted</p>
      </div>
    </div>
  </div>

  <div class="row g-4">
    <div class="col-lg-8">
      <div class="card border-0 shadow-sm">
        <div class="card-header bg-white fw-bold py-3">
          <i class="bi bi-clock-history me-2 text-primary"></i>Recent Applications
        </div>
        <div class="card-body p-0">
          <% if (myApps.isEmpty()) { %>
            <div class="text-center py-5 text-muted">
              <i class="bi bi-inbox fs-1 d-block mb-2"></i>No applications yet.
              <a href="jobs.jsp" class="btn btn-primary btn-sm mt-2">Browse Jobs</a>
            </div>
          <% } else { %>
          <div class="table-responsive">
            <table class="table table-hover mb-0">
              <thead class="table-light"><tr>
                <th>Job Title</th><th>Company</th><th>Applied On</th><th>Status</th>
              </tr></thead>
              <tbody>
                <% for (Application app : myApps) { %>
                <tr>
                  <td class="fw-semibold"><%= app.getJobTitle() %></td>
                  <td><%= app.getCompany() %></td>
                  <td><small class="text-muted"><%= app.getApplyDate() != null ? app.getApplyDate().substring(0,10) : "-" %></small></td>
                  <td>
                    <% String st = app.getStatus(); %>
                    <span class="badge <%=
                      "accepted".equals(st) ? "bg-success" :
                      "rejected".equals(st) ? "bg-danger" :
                      "reviewed".equals(st) ? "bg-info" : "bg-warning text-dark" %>">
                      <%= st %>
                    </span>
                  </td>
                </tr>
                <% } %>
              </tbody>
            </table>
          </div>
          <% } %>
        </div>
      </div>
    </div>
    <div class="col-lg-4">
      <div class="card border-0 shadow-sm">
        <div class="card-header bg-white fw-bold py-3"><i class="bi bi-lightning me-2 text-warning"></i>Quick Actions</div>
        <div class="card-body d-grid gap-2">
          <a href="jobs.jsp" class="btn btn-outline-primary"><i class="bi bi-search me-2"></i>Browse Jobs</a>
          <a href="applications.jsp" class="btn btn-outline-secondary"><i class="bi bi-list-check me-2"></i>All Applications</a>
          <a href="uploadResume.jsp" class="btn btn-outline-success"><i class="bi bi-upload me-2"></i>Upload Resume</a>
        </div>
      </div>
    </div>
  </div>

  <!-- ===== EMPLOYER DASHBOARD ===== -->
  <% } else if ("employer".equals(role)) {
       List<Job> myJobs = jobDAO.getJobsByEmployer(userId); %>

  <div class="row g-4 mb-4">
    <div class="col-md-4">
      <div class="card stat-card border-0 shadow-sm text-center p-4">
        <i class="bi bi-briefcase fs-1 text-primary mb-2"></i>
        <h2 class="fw-bold"><%= myJobs.size() %></h2>
        <p class="text-muted mb-0">Jobs Posted</p>
      </div>
    </div>
    <div class="col-md-4">
      <div class="card stat-card border-0 shadow-sm text-center p-4">
        <i class="bi bi-people fs-1 text-success mb-2"></i>
        <h2 class="fw-bold">
          <% int totalApps = 0; for (Job j : myJobs) totalApps += appDAO.getApplicationsByJob(j.getJobId()).size(); %>
          <%= totalApps %>
        </h2>
        <p class="text-muted mb-0">Total Applicants</p>
      </div>
    </div>
    <div class="col-md-4">
      <div class="card stat-card border-0 shadow-sm text-center p-4">
        <i class="bi bi-eye fs-1 text-warning mb-2"></i>
        <h2 class="fw-bold"><%= allJobs.size() %></h2>
        <p class="text-muted mb-0">Total Jobs on Portal</p>
      </div>
    </div>
  </div>

  <div class="row g-4">
    <div class="col-lg-8">
      <div class="card border-0 shadow-sm">
        <div class="card-header bg-white fw-bold py-3 d-flex justify-content-between align-items-center">
          <span><i class="bi bi-briefcase me-2 text-primary"></i>My Job Postings</span>
          <a href="postjob.jsp" class="btn btn-primary btn-sm"><i class="bi bi-plus me-1"></i>Post New Job</a>
        </div>
        <div class="card-body p-0">
          <% if (myJobs.isEmpty()) { %>
            <div class="text-center py-5 text-muted">
              <i class="bi bi-inbox fs-1 d-block mb-2"></i>No jobs posted yet.
              <a href="postjob.jsp" class="btn btn-primary btn-sm mt-2">Post a Job</a>
            </div>
          <% } else { %>
          <div class="table-responsive">
            <table class="table table-hover mb-0">
              <thead class="table-light"><tr><th>Title</th><th>Location</th><th>Salary</th><th>Applicants</th></tr></thead>
              <tbody>
                <% for (Job j : myJobs) {
                     int cnt = appDAO.getApplicationsByJob(j.getJobId()).size(); %>
                <tr>
                  <td class="fw-semibold"><%= j.getTitle() %></td>
                  <td><small><i class="bi bi-geo-alt me-1"></i><%= j.getLocation() %></small></td>
                  <td><span class="badge bg-success-subtle text-success"><%= j.getSalary() %></span></td>
                  <td><span class="badge bg-primary"><%= cnt %></span></td>
                </tr>
                <% } %>
              </tbody>
            </table>
          </div>
          <% } %>
        </div>
      </div>
    </div>
    <div class="col-lg-4">
      <div class="card border-0 shadow-sm">
        <div class="card-header bg-white fw-bold py-3"><i class="bi bi-lightning me-2 text-warning"></i>Quick Actions</div>
        <div class="card-body d-grid gap-2">
          <a href="postjob.jsp" class="btn btn-outline-primary"><i class="bi bi-plus-circle me-2"></i>Post a Job</a>
          <a href="applications.jsp" class="btn btn-outline-secondary"><i class="bi bi-people me-2"></i>View Applicants</a>
          <a href="jobs.jsp" class="btn btn-outline-success"><i class="bi bi-search me-2"></i>Browse All Jobs</a>
        </div>
      </div>
    </div>
  </div>

  <!-- ===== ADMIN DASHBOARD ===== -->
  <% } else if ("admin".equals(role)) {
       List<Application> allApps = appDAO.getAllApplications(); %>

  <div class="row g-4 mb-4">
    <div class="col-md-3">
      <div class="card stat-card border-0 shadow-sm text-center p-4">
        <i class="bi bi-briefcase fs-1 text-primary mb-2"></i>
        <h2 class="fw-bold"><%= allJobs.size() %></h2>
        <p class="text-muted mb-0">Total Jobs</p>
      </div>
    </div>
    <div class="col-md-3">
      <div class="card stat-card border-0 shadow-sm text-center p-4">
        <i class="bi bi-file-earmark-text fs-1 text-success mb-2"></i>
        <h2 class="fw-bold"><%= allApps.size() %></h2>
        <p class="text-muted mb-0">Total Applications</p>
      </div>
    </div>
    <div class="col-md-3">
      <div class="card stat-card border-0 shadow-sm text-center p-4">
        <i class="bi bi-check-circle fs-1 text-warning mb-2"></i>
        <h2 class="fw-bold">
          <% int acc = 0; for (Application a : allApps) if ("accepted".equals(a.getStatus())) acc++; %>
          <%= acc %>
        </h2>
        <p class="text-muted mb-0">Accepted</p>
      </div>
    </div>
    <div class="col-md-3">
      <div class="card stat-card border-0 shadow-sm text-center p-4">
        <i class="bi bi-x-circle fs-1 text-danger mb-2"></i>
        <h2 class="fw-bold">
          <% int rej = 0; for (Application a : allApps) if ("rejected".equals(a.getStatus())) rej++; %>
          <%= rej %>
        </h2>
        <p class="text-muted mb-0">Rejected</p>
      </div>
    </div>
  </div>

  <div class="card border-0 shadow-sm">
    <div class="card-header bg-white fw-bold py-3"><i class="bi bi-table me-2 text-primary"></i>All Applications (Admin View)</div>
    <div class="card-body p-0">
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead class="table-light"><tr>
            <th>Applicant</th><th>Email</th><th>Job</th><th>Company</th><th>Date</th><th>Status</th><th>Action</th>
          </tr></thead>
          <tbody>
            <% for (Application app : allApps) { %>
            <tr>
              <td class="fw-semibold"><%= app.getApplicantName() %></td>
              <td><small><%= app.getApplicantEmail() %></small></td>
              <td><%= app.getJobTitle() %></td>
              <td><%= app.getCompany() %></td>
              <td><small class="text-muted"><%= app.getApplyDate() != null ? app.getApplyDate().substring(0,10) : "-" %></small></td>
              <td>
                <span class="badge <%=
                  "accepted".equals(app.getStatus()) ? "bg-success" :
                  "rejected".equals(app.getStatus()) ? "bg-danger" :
                  "reviewed".equals(app.getStatus()) ? "bg-info" : "bg-warning text-dark" %>">
                  <%= app.getStatus() %>
                </span>
              </td>
              <td>
                <form action="updatestatus" method="post" class="d-inline">
                  <input type="hidden" name="appId" value="<%= app.getApplicationId() %>">
                  <select name="status" class="form-select form-select-sm d-inline w-auto" onchange="this.form.submit()">
                    <option value="pending"  <%= "pending".equals(app.getStatus())  ? "selected" : "" %>>Pending</option>
                    <option value="reviewed" <%= "reviewed".equals(app.getStatus()) ? "selected" : "" %>>Reviewed</option>
                    <option value="accepted" <%= "accepted".equals(app.getStatus()) ? "selected" : "" %>>Accepted</option>
                    <option value="rejected" <%= "rejected".equals(app.getStatus()) ? "selected" : "" %>>Rejected</option>
                  </select>
                </form>
              </td>
            </tr>
            <% } %>
          </tbody>
        </table>
      </div>
    </div>
  </div>
  <% } %>
</div>

<footer class="bg-dark text-white text-center py-3 mt-5">
  <p class="mb-0">&copy; 2025 JobPortal. All rights reserved.</p>
</footer>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
