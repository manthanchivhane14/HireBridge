<%@ page language="java" contentType="text/html; charset=UTF-8" %>
<%
    if (session == null || session.getAttribute("user") == null) { response.sendRedirect("login.jsp"); return; }
    String role = (String) session.getAttribute("userRole");
    if (!"jobseeker".equals(role)) { response.sendRedirect("dashboard.jsp"); return; }
    String msg = request.getParameter("msg");
    String err = request.getParameter("error");
%>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Upload Resume - JobPortal</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css" rel="stylesheet">
  <link href="css/style.css" rel="stylesheet">
</head>
<body>
<%@ include file="navbar.jsp" %>

<div class="container py-5">
  <div class="row justify-content-center">
    <div class="col-lg-6">
      <div class="card border-0 shadow-lg">
        <div class="card-header text-white py-4" style="background: linear-gradient(135deg,#667eea,#764ba2);">
          <h3 class="mb-0 fw-bold"><i class="bi bi-upload me-2"></i>Upload Resume</h3>
          <p class="mb-0 opacity-75">Upload your latest resume (PDF, DOC, DOCX)</p>
        </div>
        <div class="card-body p-5">
          <% if ("success".equals(msg)) { %>
            <div class="alert alert-success"><i class="bi bi-check-circle me-2"></i>Resume uploaded successfully!</div>
          <% } %>
          <% if ("filetype".equals(err)) { %>
            <div class="alert alert-danger"><i class="bi bi-x-circle me-2"></i>Only PDF, DOC, and DOCX files are allowed.</div>
          <% } %>
          <% if ("failed".equals(err)) { %>
            <div class="alert alert-danger"><i class="bi bi-x-circle me-2"></i>Upload failed. Please try again.</div>
          <% } %>

          <div class="upload-area text-center p-5 mb-4 rounded-3 border-2 border-dashed">
            <i class="bi bi-file-earmark-pdf fs-1 text-danger mb-3 d-block"></i>
            <h5 class="fw-bold">Drag & Drop or Click to Upload</h5>
            <p class="text-muted small">Supported formats: PDF, DOC, DOCX (Max 5MB)</p>
          </div>

          <form action="uploadresume" method="post" enctype="multipart/form-data">
            <div class="mb-4">
              <label class="form-label fw-semibold">Select Resume File <span class="text-danger">*</span></label>
              <input type="file" name="resume" class="form-control form-control-lg" accept=".pdf,.doc,.docx" required
                     onchange="document.getElementById('fileName').textContent = this.files[0]?.name || ''">
              <small id="fileName" class="text-muted mt-1 d-block"></small>
            </div>
            <div class="d-grid">
              <button type="submit" class="btn btn-primary btn-lg fw-bold">
                <i class="bi bi-cloud-upload me-2"></i>Upload Resume
              </button>
            </div>
          </form>

          <div class="mt-4 p-3 bg-light rounded-3">
            <h6 class="fw-bold mb-2"><i class="bi bi-lightbulb me-2 text-warning"></i>Tips for a great resume:</h6>
            <ul class="small text-muted mb-0">
              <li>Keep it to 1-2 pages</li>
              <li>Include relevant skills and experience</li>
              <li>Use a clean, professional format</li>
              <li>Update it regularly</li>
            </ul>
          </div>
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
