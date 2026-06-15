package com.jobportal.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "jobs")
public class Job {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String title;
    
    @ManyToOne
    @JoinColumn(name = "company_id")
    private Company company;
    
    private String location;
    private String type; // Full-time, Part-time, Contract, Internship
    
    @Column(length = 3000)
    private String description;
    
    @Column(length = 1000)
    private String requirements;
    
    @Column(length = 1000)
    private String responsibilities;
    
    private String minSalary;
    private String maxSalary;
    private String experienceMin;
    private String experienceMax;
    
    @Column(length = 500)
    private String skills;
    
    private String education;
    private String industry;
    private Integer openings;
    private String workMode; // Remote, Hybrid, On-site
    
    @Column(name = "posted_by")
    private Long postedBy;
    
    @Column(name = "posted_date")
    private LocalDateTime postedDate;
    
    @Column(name = "deadline")
    private LocalDateTime deadline;
    
    private String status; // ACTIVE, CLOSED, DRAFT
    private Integer viewCount = 0;
    private Integer applicationCount = 0;
    
    @PrePersist
    protected void onCreate() {
        postedDate = LocalDateTime.now();
        status = "ACTIVE";
    }
}
