package com.jobportal.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "applications")
public class Application {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "job_id")
    private Job job;
    
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;
    
    @Column(length = 2000)
    private String coverLetter;
    
    private String resumeUrl;

    // Path to uploaded resume file (uploads/applications/userId_jobId_timestamp.pdf)
    private String resumePath;

    // Comma-separated skills extracted from resume by ResumeParserService
    @Column(length = 1000)
    private String resumeSkills;

    private String status; // PENDING, SHORTLISTED, REJECTED, INTERVIEW_SCHEDULED, HIRED
    
    @Column(name = "applied_date")
    private LocalDateTime appliedDate;
    
    @Column(name = "updated_date")
    private LocalDateTime updatedDate;
    
    private String feedback;
    private Integer rating;
    
    // Interview scheduling fields
    @Column(name = "interview_date")
    private String interviewDate;
    
    @Column(name = "interview_time")
    private String interviewTime;
    
    @PrePersist
    protected void onCreate() {
        appliedDate = LocalDateTime.now();
        status = "PENDING";
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedDate = LocalDateTime.now();
    }
}
