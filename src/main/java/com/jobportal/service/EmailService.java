package com.jobportal.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:noreply@jobportal.com}")
    private String fromEmail;

    // Called when a user applies for a job
    @Async
    public void sendApplicationConfirmation(String toEmail, String applicantName,
                                            String jobTitle, String companyName) {
        send(toEmail,
             "Job Application Received – " + jobTitle,
             "Dear " + applicantName + ",\n\n"
             + "Your application for " + jobTitle + " at " + companyName
             + " has been submitted successfully.\n\n"
             + "We will notify you once the employer reviews your application.\n\n"
             + "Best regards,\nJobPortal Team");
    }

    // Called when employer updates application status
    @Async
    public void sendStatusUpdate(String toEmail, String applicantName,
                                 String jobTitle, String companyName, String status) {
        String subject = "Application Status Update – " + jobTitle;
        String body = "Dear " + applicantName + ",\n\n"
                + "Your application for " + jobTitle + " at " + companyName
                + " has been updated.\n\n"
                + "Current Status: " + formatStatus(status) + "\n\n";

        body += switch (status.toUpperCase()) {
            case "SHORTLISTED", "INTERVIEW_SCHEDULED" ->
                "Congratulations! The employer is interested in your profile. "
                + "Please check your dashboard for further details.\n\n";
            case "HIRED" ->
                "Congratulations! You have been selected for this position. "
                + "The employer will contact you shortly.\n\n";
            case "REJECTED" ->
                "Thank you for your interest. Unfortunately, your application was not selected "
                + "at this time. Keep applying — the right opportunity is out there!\n\n";
            default -> "Log in to your dashboard to view more details.\n\n";
        };

        body += "Best regards,\nJobPortal Team";
        send(toEmail, subject, body);
    }

    // Called when a new job matching user skills is posted (optional alert)
    @Async
    public void sendJobAlert(String toEmail, String userName, String jobTitle, String companyName) {
        send(toEmail,
             "New Job Alert – " + jobTitle,
             "Hi " + userName + ",\n\n"
             + "A new job matching your profile has been posted:\n\n"
             + "Role    : " + jobTitle + "\n"
             + "Company : " + companyName + "\n\n"
             + "Log in to JobPortal to apply now.\n\n"
             + "Best regards,\nJobPortal Team");
    }

    // ---- private helper ----
    private void send(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (Exception e) {
            // Log but don't crash the main flow if email fails
            System.err.println("Email send failed to " + to + ": " + e.getMessage());
        }
    }

    private String formatStatus(String status) {
        return status.replace("_", " ");
    }
}
