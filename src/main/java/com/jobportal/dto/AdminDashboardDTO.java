package com.jobportal.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardDTO {

    private long totalUsers;
    private long totalJobs;
    private long totalApplications;

    // Breakdown by application status
    private long pendingApplications;
    private long acceptedApplications;
    private long rejectedApplications;

    private List<JobDTO>         recentJobs;
    private List<ApplicationDTO> recentApplications;
}
