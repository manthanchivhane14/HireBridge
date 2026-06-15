package com.jobportal.dto;

import com.jobportal.model.SavedJob;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class SavedJobDTO {

    private Long id;
    private Long jobId;
    private String jobTitle;
    private String companyName;
    private String location;
    private String type;
    private String workMode;
    private String minSalary;
    private String maxSalary;
    private String skills;
    private String status;
    private LocalDateTime savedAt;

    public static SavedJobDTO from(SavedJob savedJob) {
        SavedJobDTO dto = new SavedJobDTO();
        dto.setId(savedJob.getId());
        dto.setSavedAt(savedJob.getSavedAt());

        if (savedJob.getJob() != null) {
            var job = savedJob.getJob();
            dto.setJobId(job.getId());
            dto.setJobTitle(job.getTitle());
            dto.setLocation(job.getLocation());
            dto.setType(job.getType());
            dto.setWorkMode(job.getWorkMode());
            dto.setMinSalary(job.getMinSalary());
            dto.setMaxSalary(job.getMaxSalary());
            dto.setSkills(job.getSkills());
            dto.setStatus(job.getStatus());
            dto.setCompanyName(job.getCompany() != null ? job.getCompany().getName() : null);
        }
        return dto;
    }
}
