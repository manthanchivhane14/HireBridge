package com.jobportal.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

@Entity
@Data
@Table(name = "jobseeker_profiles")
public class JobSeekerProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @OneToOne
    @JoinColumn(name = "user_id")
    private User user;
    
    private String headline;
    
    @Column(length = 2000)
    private String summary;
    
    private String currentLocation;
    private String preferredLocation;
    private Integer experienceYears;
    private String currentSalary;
    private String expectedSalary;
    private String noticePeriod;
    
    @Column(length = 1000)
    private String skills;
    
    private String education;
    private String resumeUrl;
    private LocalDate dateOfBirth;
    private String gender;
    private String linkedinUrl;
    private String githubUrl;
    private String portfolioUrl;
}
