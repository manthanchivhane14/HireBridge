package com.jobportal.dto;

import com.jobportal.model.Job;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class JobDTO {
    private Long id;
    private String title;
    private String companyName;
    private String location;
    private String type;
    private String workMode;
    private String minSalary;
    private String maxSalary;
    private String experienceMin;
    private String experienceMax;
    private String skills;
    private String description;
    private String industry;
    private Integer openings;
    private String status;
    private LocalDateTime postedDate;
    private LocalDateTime deadline;
    private Integer viewCount;
    private Integer applicationCount;

    public static JobDTO from(Job job) {
        JobDTO dto = new JobDTO();
        dto.setId(job.getId());
        dto.setTitle(job.getTitle());
        dto.setCompanyName(job.getCompany() != null ? job.getCompany().getName() : null);
        dto.setLocation(job.getLocation());
        dto.setType(job.getType());
        dto.setWorkMode(job.getWorkMode());
        dto.setMinSalary(job.getMinSalary());
        dto.setMaxSalary(job.getMaxSalary());
        dto.setExperienceMin(job.getExperienceMin());
        dto.setExperienceMax(job.getExperienceMax());
        dto.setSkills(job.getSkills());
        dto.setDescription(job.getDescription());
        dto.setIndustry(job.getIndustry());
        dto.setOpenings(job.getOpenings());
        dto.setStatus(job.getStatus());
        dto.setPostedDate(job.getPostedDate());
        dto.setDeadline(job.getDeadline());
        dto.setViewCount(job.getViewCount());
        dto.setApplicationCount(job.getApplicationCount());
        return dto;
    }
}
