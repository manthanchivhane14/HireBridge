package com.jobportal.dto;

import com.jobportal.model.Job;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RecommendationDTO {

    private Long   jobId;
    private String title;
    private String companyName;
    private String location;
    private String type;
    private String workMode;
    private String minSalary;
    private String maxSalary;
    private String skills;
    private int    matchScore;

    public static RecommendationDTO from(Job job, int score) {
        RecommendationDTO dto = new RecommendationDTO();
        dto.setJobId(job.getId());
        dto.setTitle(job.getTitle());
        dto.setLocation(job.getLocation());
        dto.setType(job.getType());
        dto.setWorkMode(job.getWorkMode());
        dto.setMinSalary(job.getMinSalary());
        dto.setMaxSalary(job.getMaxSalary());
        dto.setSkills(job.getSkills());
        dto.setMatchScore(score);
        dto.setCompanyName(job.getCompany() != null ? job.getCompany().getName() : null);
        return dto;
    }
}
