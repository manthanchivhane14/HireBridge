package com.jobportal.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    // Legacy single-field name (kept for backward compat with DataInitializer)
    private String fullName;

    // Split name fields
    private String firstName;
    private String lastName;

    private String phone;
    private String role; // JOBSEEKER, EMPLOYER, ADMIN

    // Profile fields
    private String location;

    @Column(length = 1000)
    private String skills;

    private Integer experienceYears;
    private String education;

    @Column(length = 2000)
    private String about;

    // ── 10th ──
    private String  tenthSchool;
    private Double  tenthPercentage;
    private Integer tenthYear;

    // ── 12th ──
    private String  twelfthCollege;
    private Double  twelfthPercentage;
    private Integer twelfthYear;

    // ── Degree ──
    private String  degreeName;
    private String  degreeCollege;
    private Double  degreeCgpa;
    private Integer degreeYear;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    private Boolean active = true;
    private String profileImage;

    @Column(name = "resume_path")
    private String resumePath;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
