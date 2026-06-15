<%@ page language="java" contentType="text/html; charset=UTF-8" %>
<%@ page import="com.jobportal.dao.*, com.jobportal.model.*, java.util.*" %>
<%
    if (session == null || session.getAttribute("user") == null) { response.sendRedirect("login.jsp"); return; }
    String role = (String) session.getAttribute("userRole");
    int userId  = (int) session.getAttribute("userId");
    ApplicationDAO appDAO = new ApplicationDAO();
    JobDAO jobDAO = new JobDAO();
    List<Application> applications;
    if ("admin".equals(role)) {
        applications = appDAO.getAllApplications();
    } else if ("employer".equals(role)) {
        applications = new ArrayList<>();
        for (Job j : jobDAO.getJobsByEmployer(userId))
            applications.addAll(appDAO.getApplicationsByJob(j.getJobId()));
    } else {
        applications = appDAO.getApplicationsByUser(userId);
    }
%>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Applications - JobPortal</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css" rel="stylesheet">
  <link href="css/style.css" rel="stylesheet">
</head>
<body>
<%@ include file="navbar.jsp" %>

<div class="container py-5">
  <div class="d-flex justify-content-between align-items-center mb-4">
    <h3 class="fw-bold mb-0">
      <i class="bi bi-file-earmark-text me-2 text-primary"></i>
      <% if ("jobseeker".equals(role)) { %>My Applications
      <% } else if ("employer".equals(role)) { %>Applicants for My Jobs
      <% } else { %>All Applications (Admin)
      <% } %>
    </h3>
    <span class="badge bg-primary fs-6"><%= applications.size() %> Total</span>
  </div>

  <% String msg = request.getParameter("msg");
     if ("applied".equals(msg)) { %><div class="alert alert-success alert-dismissible fade show"><i class="bi bi-check-circle me-2"></i>Application submitted!<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div><% }
     if ("updated".equals(msg)) { %><div class="alert alert-success alert-dismissible fade show"><i class="bi bi-check-circle me-2"></i>Status updated.<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div><% } %>

  <% if (applications.isEmpty()) { %>
    <div class="text-center py-5 text-muted">
      <i class="bi bi-inbox fs-1 d-block mb-3"></i>
      <h5>No applications found.</h5>
      <% if ("jobseeker".equals(role)) { %><a href="jobs.jsp" class="btn btn-primary mt-2">Browse Jobs</a><% } %>
    </div>
  <% } else { %>
  <div class="card border-0 shadow-sm">
    <div class="card-body p-0">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light">
            <tr>
              <% if (!"jobseeker".equals(role)) { %><th>Applicant</th><th>Email</th><% } %>
              <th>Job Title</th><th>Company</th><th>Applied On</th><th>Status</th>
              <% if ("employer".equals(role) || "admin".equals(role)) { %><th>Update Status</th><% } %>
            </tr>
          </thead>
          <tbody>
            <% for (Application app : applications) { %>
            <tr>
              <% if (!"jobseeker".equals(role)) { %>
                <td class="fw-semibold"><i class="bi bi-person-circle me-1 text-muted"></i><%= app.getApplicantName() %></td>
                <td><small class="text-muted"><%= app.getApplicantEmail() %></small></td>
              <% } %>
              <td class="fw-semibold"><%= app.getJobTitle() %></td>
              <td><%= app.getCompany() %></td>
              <td><small class="text-muted"><%= app.getApplyDate() != null ? app.getApplyDate().substring(0,10) : "-" %></small></td>
              <td>
                <span class="badge <%=
                  "accepted".equals(app.getStatus()) ? "bg-success" :
                  "rejected".equals(app.getStatus()) ? "bg-danger" :
                  "reviewed".equals(app.getStatus()) ? "bg-info" : "bg-warning text-dark" %>">
                  <i class="bi bi-circle-fill me-1" style="font-size:0.5rem"></i><%= app.getStatus() %>
                </span>
              </td>
              <% if ("employer".equals(role) || "admin".equals(role)) { %>
              <td>
                <form action="updatestatus" method="post" class="d-inline">
                  <input type="hidden" name="appId" value="<%= app.getApplicationId() %>">
                  <select name="status" class="form-select form-select-sm" style="width:130px" onchange="this.form.submit()">
                    <option value="pending"  <%= "pending".equals(app.getStatus())  ? "selected" : "" %>>Pending</option>
                    <option value="reviewed" <%= "reviewed".equals(app.getStatus()) ? "selected" : "" %>>Reviewed</option>
                    <option value="accepted" <%= "accepted".equals(app.getStatus()) ? "selected" : "" %>>Accepted</option>
                    <option value="rejected" <%= "rejected".equals(app.getStatus()) ? "selected" : "" %>>Rejected</option>
                  </select>
                </form>
              </td>
              <% } %>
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
