<%@ page language="java" contentType="text/html; charset=UTF-8" %>
<nav class="navbar navbar-expand-lg navbar-dark sticky-top" style="background: linear-gradient(135deg,#667eea,#764ba2);">
  <div class="container">
    <a class="navbar-brand fw-bold fs-4" href="index.jsp">
      <i class="bi bi-briefcase-fill me-2"></i>JobPortal
    </a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="navMenu">
      <ul class="navbar-nav me-auto">
        <li class="nav-item"><a class="nav-link" href="index.jsp"><i class="bi bi-house me-1"></i>Home</a></li>
        <li class="nav-item"><a class="nav-link" href="jobs.jsp"><i class="bi bi-search me-1"></i>Browse Jobs</a></li>
        <% if (session.getAttribute("user") != null) { %>
          <li class="nav-item"><a class="nav-link" href="dashboard.jsp"><i class="bi bi-speedometer2 me-1"></i>Dashboard</a></li>
          <% if ("employer".equals(session.getAttribute("userRole")) || "admin".equals(session.getAttribute("userRole"))) { %>
            <li class="nav-item"><a class="nav-link" href="postjob.jsp"><i class="bi bi-plus-circle me-1"></i>Post Job</a></li>
          <% } %>
          <li class="nav-item"><a class="nav-link" href="applications.jsp"><i class="bi bi-file-earmark-text me-1"></i>Applications</a></li>
          <% if ("jobseeker".equals(session.getAttribute("userRole"))) { %>
            <li class="nav-item"><a class="nav-link" href="uploadResume.jsp"><i class="bi bi-upload me-1"></i>Resume</a></li>
          <% } %>
        <% } %>
      </ul>
      <ul class="navbar-nav ms-auto">
        <% if (session.getAttribute("user") != null) { %>
          <li class="nav-item dropdown">
            <a class="nav-link dropdown-toggle" href="#" data-bs-toggle="dropdown">
              <i class="bi bi-person-circle me-1"></i><%= session.getAttribute("userName") %>
            </a>
            <ul class="dropdown-menu dropdown-menu-end">
              <li><span class="dropdown-item-text text-muted small">
                <i class="bi bi-shield-check me-1"></i><%= session.getAttribute("userRole") %>
              </span></li>
              <li><hr class="dropdown-divider"></li>
              <li><a class="dropdown-item text-danger" href="logout"><i class="bi bi-box-arrow-right me-1"></i>Logout</a></li>
            </ul>
          </li>
        <% } else { %>
          <li class="nav-item"><a class="nav-link" href="login.jsp">Login</a></li>
          <li class="nav-item"><a class="btn btn-light btn-sm ms-2 fw-semibold" href="register.jsp">Register</a></li>
        <% } %>
      </ul>
    </div>
  </div>
</nav>
