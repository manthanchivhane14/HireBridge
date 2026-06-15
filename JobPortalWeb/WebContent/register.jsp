<%@ page language="java" contentType="text/html; charset=UTF-8" %>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Register - JobPortal</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css" rel="stylesheet">
  <link href="css/style.css" rel="stylesheet">
</head>
<body class="auth-bg">
<% if (session == null) session = request.getSession(true); %>
<%@ include file="navbar.jsp" %>

<div class="container d-flex justify-content-center align-items-center py-5">
  <div class="auth-card card border-0 shadow-lg p-5" style="width:100%;max-width:480px;">
    <div class="text-center mb-4">
      <div class="auth-icon mb-3"><i class="bi bi-person-plus-fill fs-1 text-primary"></i></div>
      <h3 class="fw-bold">Create Account</h3>
      <p class="text-muted">Join thousands of professionals</p>
    </div>

    <% if (request.getAttribute("error") != null) { %>
      <div class="alert alert-danger"><i class="bi bi-exclamation-circle me-2"></i><%= request.getAttribute("error") %></div>
    <% } %>

    <form action="register" method="post">
      <div class="mb-3">
        <label class="form-label fw-semibold">Full Name</label>
        <div class="input-group">
          <span class="input-group-text"><i class="bi bi-person"></i></span>
          <input type="text" name="name" class="form-control" placeholder="John Doe" required>
        </div>
      </div>
      <div class="mb-3">
        <label class="form-label fw-semibold">Email Address</label>
        <div class="input-group">
          <span class="input-group-text"><i class="bi bi-envelope"></i></span>
          <input type="email" name="email" class="form-control" placeholder="you@example.com" required>
        </div>
      </div>
      <div class="mb-3">
        <label class="form-label fw-semibold">Password</label>
        <div class="input-group">
          <span class="input-group-text"><i class="bi bi-lock"></i></span>
          <input type="password" name="password" class="form-control" placeholder="Min 6 characters" minlength="6" required>
        </div>
      </div>
      <div class="mb-4">
        <label class="form-label fw-semibold">I am a</label>
        <div class="d-flex gap-3">
          <div class="form-check role-card flex-fill p-3 border rounded-3">
            <input class="form-check-input" type="radio" name="role" value="jobseeker" id="seeker" checked>
            <label class="form-check-label w-100" for="seeker">
              <i class="bi bi-person-workspace d-block fs-4 text-primary mb-1"></i>
              <span class="fw-semibold">Job Seeker</span>
            </label>
          </div>
          <div class="form-check role-card flex-fill p-3 border rounded-3">
            <input class="form-check-input" type="radio" name="role" value="employer" id="employer">
            <label class="form-check-label w-100" for="employer">
              <i class="bi bi-building d-block fs-4 text-success mb-1"></i>
              <span class="fw-semibold">Employer</span>
            </label>
          </div>
        </div>
      </div>
      <button type="submit" class="btn btn-primary w-100 btn-lg fw-bold">
        <i class="bi bi-person-check me-2"></i>Create Account
      </button>
    </form>

    <hr class="my-4">
    <p class="text-center mb-0">Already have an account?
      <a href="login.jsp" class="text-primary fw-semibold">Login here</a>
    </p>
  </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
