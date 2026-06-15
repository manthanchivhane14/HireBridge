package com.jobportal.dto;

import lombok.Data;

@Data
public class JobSearchCriteria {
    private String keyword;
    private String location;
    private String jobType;
    private String experienceMin;
    private String experienceMax;
    private String skills;
    private String industry;
    private String workMode;
    private Long companyId;
}
