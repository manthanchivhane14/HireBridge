package com.jobportal.dto;

import com.jobportal.model.Application;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ApplicationDTO {

    private Long id;
    private Long jobId;
    private String jobTitle;
    private String companyName;
    private Long applicantId;
    private String applicantName;
    private String applicantEmail;
    private String resumeUrl;
    private String resumePath;
    private String coverLetter;
    private String status;
    private String feedback;
    private LocalDateTime appliedDate;
    private LocalDateTime updatedDate;
    private String interviewDate;
    private String interviewTime;
    private String resumeSkills; // comma-separated skills extracted from resume

    public static ApplicationDTO from(Application app) {
        ApplicationDTO dto = new ApplicationDTO();
        dto.setId(app.getId());
        dto.setStatus(app.getStatus());
        dto.setResumeUrl(app.getResumeUrl());
        dto.setResumePath(app.getResumePath());
        dto.setCoverLetter(app.getCoverLetter());
        dto.setFeedback(app.getFeedback());
        dto.setAppliedDate(app.getAppliedDate());
        dto.setUpdatedDate(app.getUpdatedDate());
        dto.setInterviewDate(app.getInterviewDate());
        dto.setInterviewTime(app.getInterviewTime());
        dto.setResumeSkills(app.getResumeSkills());

        if (app.getJob() != null) {
            dto.setJobId(app.getJob().getId());
            dto.setJobTitle(app.getJob().getTitle());
            dto.setCompanyName(app.getJob().getCompany() != null
                    ? app.getJob().getCompany().getName() : null);
        }
        if (app.getUser() != null) {
            dto.setApplicantId(app.getUser().getId());
            dto.setApplicantName(app.getUser().getFullName());
            dto.setApplicantEmail(app.getUser().getEmail());
        }
        return dto;
    }
}
