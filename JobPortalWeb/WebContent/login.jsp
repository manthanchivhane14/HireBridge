<%@ page language="java" contentType="text/html; charset=UTF-8" %>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Login - JobPortal</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css" rel="stylesheet">
  <link href="css/style.css" rel="stylesheet">
</head>
<body class="auth-bg">
<% if (session == null) session = request.getSession(true); %>
<%@ include file="navbar.jsp" %>

<div class="container d-flex justify-content-center align-items-center" style="min-height:85vh;">
  <div class="auth-card card border-0 shadow-lg p-5" style="width:100%;max-width:440px;">
    <div class="text-center mb-4">
      <div class="auth-icon mb-3"><i class="bi bi-person-circle fs-1 text-primary"></i></div>
      <h3 class="fw-bold">Welcome Back</h3>
      <p class="text-muted">Login to your JobPortal account</p>
    </div>

    <% if ("registered".equals(request.getParameter("msg"))) { %>
      <div class="alert alert-success"><i class="bi bi-check-circle me-2"></i>Registered successfully! Please login.</div>
    <% } %>
    <% if ("loggedout".equals(request.getParameter("msg"))) { %>
      <div class="alert alert-info"><i class="bi bi-info-circle me-2"></i>You have been logged out.</div>
    <% } %>
    <% if (request.getAttribute("error") != null) { %>
      <div class="alert alert-danger"><i class="bi bi-exclamation-circle me-2"></i><%= request.getAttribute("error") %></div>
    <% } %>

    <form action="login" method="post">
      <div class="mb-3">
        <label class="form-label fw-semibold">Email Address</label>
        <div class="input-group">
          <span class="input-group-text"><i class="bi bi-envelope"></i></span>
          <input type="email" name="email" class="form-control" placeholder="you@example.com" required>
        </div>
      </div>
      <div class="mb-4">
        <label class="form-label fw-semibold">Password</label>
        <div class="input-group">
          <span class="input-group-text"><i class="bi bi-lock"></i></span>
          <input type="password" name="password" class="form-control" placeholder="Enter password" required>
        </div>
      </div>
      <button type="submit" class="btn btn-primary w-100 btn-lg fw-bold">
        <i class="bi bi-box-arrow-in-right me-2"></i>Login
      </button>
    </form>

    <hr class="my-4">
    <p class="text-center mb-0">Don't have an account?
      <a href="register.jsp" class="text-primary fw-semibold">Register here</a>
    </p>

    <div class="mt-4 p-3 bg-light rounded-3">
      <p class="fw-semibold mb-2 small text-muted">Demo Accounts:</p>
      <small class="d-block text-muted"><b>Admin:</b> admin@jobportal.com / admin123</small>
      <small class="d-block text-muted"><b>Employer:</b> hr@techcorp.com / employer123</small>
      <small class="d-block text-muted"><b>Seeker:</b> john@example.com / user123</small>
    </div>
  </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
