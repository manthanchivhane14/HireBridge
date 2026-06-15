<%@ page language="java" contentType="text/html; charset=UTF-8" %>
<%
    if (session == null || session.getAttribute("user") == null) { response.sendRedirect("login.jsp"); return; }
    String role = (String) session.getAttribute("userRole");
    if (!"employer".equals(role) && !"admin".equals(role)) { response.sendRedirect("dashboard.jsp"); return; }
%>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Post a Job - JobPortal</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css" rel="stylesheet">
  <link href="css/style.css" rel="stylesheet">
</head>
<body>
<%@ include file="navbar.jsp" %>

<div class="container py-5">
  <div class="row justify-content-center">
    <div class="col-lg-8">
      <div class="card border-0 shadow-lg">
        <div class="card-header text-white py-4" style="background: linear-gradient(135deg,#667eea,#764ba2);">
          <h3 class="mb-0 fw-bold"><i class="bi bi-plus-circle me-2"></i>Post a New Job</h3>
          <p class="mb-0 opacity-75">Fill in the details to attract the right candidates</p>
        </div>
        <div class="card-body p-5">
          <% String error = (String) request.getAttribute("error");
             String success = request.getParameter("success");
             if (error != null) { %><div class="alert alert-danger"><i class="bi bi-x-circle me-2"></i><%= error %></div><% }
             if ("1".equals(success)) { %><div class="alert alert-success"><i class="bi bi-check-circle me-2"></i>Job posted successfully!</div><% } %>

          <form action="postjob" method="post" novalidate>
            <div class="mb-4">
              <label class="form-label fw-semibold">Job Title <span class="text-danger">*</span></label>
              <input type="text" name="title" class="form-control form-control-lg" placeholder="e.g. Senior Java Developer" required>
            </div>
            <div class="row g-3 mb-4">
              <div class="col-md-6">
                <label class="form-label fw-semibold">Company Name <span class="text-danger">*</span></label>
                <input type="text" name="company" class="form-control" placeholder="e.g. TechCorp India" required>
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">Location <span class="text-danger">*</span></label>
                <input type="text" name="location" class="form-control" placeholder="e.g. Bangalore, India" required>
              </div>
            </div>
            <div class="mb-4">
              <label class="form-label fw-semibold">Salary Range</label>
              <input type="text" name="salary" class="form-control" placeholder="e.g. ₹10-15 LPA">
            </div>
            <div class="mb-4">
              <label class="form-label fw-semibold">Job Description <span class="text-danger">*</span></label>
              <textarea name="description" class="form-control" rows="6"
                placeholder="Describe the role, responsibilities, and requirements..." required></textarea>
            </div>
            <div class="d-grid gap-2 d-md-flex justify-content-md-end">
              <a href="dashboard.jsp" class="btn btn-outline-secondary px-4">Cancel</a>
              <button type="submit" class="btn btn-primary px-5 fw-bold">
                <i class="bi bi-send me-2"></i>Post Job
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</div>

<footer class="bg-dark text-white text-center py-3 mt-5">
  <p class="mb-0">&copy; 2025 JobPortal. All rights reserved.</p>
</footer>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
