package com.jobportal.dto;

import com.jobportal.model.Project;
import lombok.Data;

@Data
public class ProjectDTO {
    private Long   id;
    private String title;
    private String description;
    private String techStack;

    public static ProjectDTO from(Project p) {
        ProjectDTO dto = new ProjectDTO();
        dto.setId(p.getId());
        dto.setTitle(p.getTitle());
        dto.setDescription(p.getDescription());
        dto.setTechStack(p.getTechStack());
        return dto;
    }
}
