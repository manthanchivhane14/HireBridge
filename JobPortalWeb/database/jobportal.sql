-- ============================================
-- Job Portal Database Script
-- Run this in MySQL before starting the app
-- ============================================

CREATE DATABASE IF NOT EXISTS jobportal;
USE jobportal;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(64) NOT NULL,
    role ENUM('jobseeker', 'employer', 'admin') DEFAULT 'jobseeker',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Jobs Table
CREATE TABLE IF NOT EXISTS jobs (
    job_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    company VARCHAR(100) NOT NULL,
    location VARCHAR(100),
    salary VARCHAR(50),
    description TEXT,
    posted_by INT,
    posted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (posted_by) REFERENCES users(user_id)
);

-- Applications Table
CREATE TABLE IF NOT EXISTS applications (
    application_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    job_id INT NOT NULL,
    apply_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('pending','reviewed','accepted','rejected') DEFAULT 'pending',
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (job_id) REFERENCES jobs(job_id)
);

-- Resumes Table
CREATE TABLE IF NOT EXISTS resumes (
    resume_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    file_path VARCHAR(300) NOT NULL,
    upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- ============================================
-- Demo Data
-- ============================================

-- Admin user (password: admin123)
INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@jobportal.com', 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3', 'admin');

-- Employer (password: employer123)
INSERT INTO users (name, email, password, role) VALUES
('TechCorp HR', 'hr@techcorp.com', '1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b', 'employer'),
('FinTech Recruiter', 'hr@fintech.com', '1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b', 'employer');

-- Job Seeker (password: user123)
INSERT INTO users (name, email, password, role) VALUES
('John Doe', 'john@example.com', 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3', 'jobseeker');

-- Demo Jobs
INSERT INTO jobs (title, company, location, salary, description, posted_by) VALUES
('Senior Java Developer', 'TechCorp', 'Bangalore, India', '₹15-25 LPA',
 'We are looking for an experienced Java developer with 5+ years of experience in Spring Boot, Microservices, and REST APIs.', 2),

('Frontend Developer', 'TechCorp', 'Remote', '₹8-14 LPA',
 'Seeking a skilled Frontend Developer proficient in React.js, HTML5, CSS3, and JavaScript.', 2),

('Data Scientist', 'FinTech Solutions', 'Mumbai, India', '₹18-30 LPA',
 'Join our data team to build ML models and derive insights from financial data using Python and TensorFlow.', 3),

('DevOps Engineer', 'TechCorp', 'Hyderabad, India', '₹12-20 LPA',
 'Looking for a DevOps Engineer with expertise in AWS, Docker, Kubernetes, and CI/CD pipelines.', 2),

('Product Manager', 'FinTech Solutions', 'Delhi, India', '₹20-35 LPA',
 'Lead product strategy and development for our fintech platform. MBA preferred with 5+ years experience.', 3),

('Android Developer', 'TechCorp', 'Pune, India', '₹10-18 LPA',
 'Build and maintain Android applications using Kotlin and Java. Experience with MVVM architecture required.', 2),

('UI/UX Designer', 'FinTech Solutions', 'Remote', '₹8-15 LPA',
 'Creative designer needed for our product team. Proficiency in Figma, Adobe XD required.', 3),

('Business Analyst', 'TechCorp', 'Chennai, India', '₹10-16 LPA',
 'Analyze business requirements and translate them into technical specifications. SQL and Agile experience needed.', 2);
