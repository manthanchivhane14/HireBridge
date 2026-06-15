# JobPortalWeb — Eclipse + Tomcat + MySQL Setup Guide

## Prerequisites
- Eclipse IDE for Enterprise Java Developers
- Apache Tomcat 10.x
- MySQL 8.x
- MySQL Connector/J JAR (mysql-connector-j-8.x.x.jar)

---

## Step 1: Set Up MySQL Database

1. Open MySQL Workbench or MySQL CLI
2. Run the SQL script:
   ```
   source /path/to/JobPortalWeb/database/jobportal.sql
   ```
3. Verify tables: `users`, `jobs`, `applications`, `resumes`

---

## Step 2: Configure DB Connection

Edit `src/com/jobportal/db/DBConnection.java`:
```java
private static final String URL  = "jdbc:mysql://localhost:3306/jobportal";
private static final String USER = "root";       // your MySQL username
private static final String PASS = "yourpassword"; // your MySQL password
```

---

## Step 3: Import Project into Eclipse

1. Open Eclipse → **File → Import → Existing Projects into Workspace**
2. Select the `JobPortalWeb` folder → Finish
3. Right-click project → **Properties → Project Facets**
   - Enable: **Dynamic Web Module 5.0**, **Java 17**

---

## Step 4: Add MySQL JDBC Driver

1. Download `mysql-connector-j-8.x.x.jar` from [mysql.com](https://dev.mysql.com/downloads/connector/j/)
2. Copy the JAR to `JobPortalWeb/WebContent/WEB-INF/lib/`
3. Right-click project → **Build Path → Configure Build Path → Libraries → Add JARs**
4. Select the JAR from `WEB-INF/lib`

---

## Step 5: Configure Tomcat in Eclipse

1. **Window → Preferences → Server → Runtime Environments → Add**
2. Select **Apache Tomcat v10.x** → Browse to Tomcat installation folder → Finish
3. In **Servers** view: right-click → **New → Server** → Select Tomcat 10.x → Finish

---

## Step 6: Deploy and Run

1. Right-click project → **Run As → Run on Server**
2. Select your Tomcat server → Finish
3. Browser opens at: `http://localhost:8080/JobPortalWeb/`

---

## Demo Credentials

| Role      | Email                  | Password     |
|-----------|------------------------|--------------|
| Admin     | admin@jobportal.com    | admin123     |
| Employer  | hr@techcorp.com        | employer123  |
| Employer  | hr@fintech.com         | employer123  |
| Job Seeker| john@example.com       | user123      |

> Passwords are stored as SHA-256 hashes in the database.

---

## Project Structure

```
JobPortalWeb/
├── database/
│   └── jobportal.sql
├── src/com/jobportal/
│   ├── db/         DBConnection.java
│   ├── util/       PasswordUtil.java
│   ├── model/      User.java, Job.java, Application.java
│   ├── dao/        UserDAO.java, JobDAO.java, ApplicationDAO.java
│   └── servlet/    RegisterServlet, LoginServlet, LogoutServlet,
│                   PostJobServlet, ApplyJobServlet,
│                   UploadResumeServlet, UpdateStatusServlet
└── WebContent/
    ├── css/        style.css
    ├── WEB-INF/    web.xml
    ├── index.jsp, login.jsp, register.jsp, navbar.jsp
    ├── dashboard.jsp, jobs.jsp, postjob.jsp
    ├── applications.jsp, uploadResume.jsp
    └── uploads/    (auto-created for resumes)
```

---

## Features

- User registration with SHA-256 password hashing
- Role-based login (jobseeker / employer / admin)
- Job posting (employer/admin)
- Job listing with search & filter
- One-click job apply
- Resume upload (PDF/DOC/DOCX)
- Application tracking with status updates
- Admin dashboard with full control
- Bootstrap 5 responsive UI
