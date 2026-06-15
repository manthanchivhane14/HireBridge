package com.jobportal.dto;

import com.jobportal.model.Company;
import lombok.Data;

@Data
public class CompanyDTO {

    private Long   id;
    private String name;
    private String description;
    private String industry;
    private String companySize;
    private String website;
    private String location;
    private String logo;
    private String foundedYear;
    private Double rating;
    private Integer reviewCount;

    public static CompanyDTO from(Company c) {
        CompanyDTO dto = new CompanyDTO();
        dto.setId(c.getId());
        dto.setName(c.getName());
        dto.setDescription(c.getDescription());
        dto.setIndustry(c.getIndustry());
        dto.setCompanySize(c.getCompanySize());
        dto.setWebsite(c.getWebsite());
        dto.setLocation(c.getLocation());
        dto.setLogo(c.getLogo());
        dto.setFoundedYear(c.getFoundedYear());
        dto.setRating(c.getRating());
        dto.setReviewCount(c.getReviewCount());
        return dto;
    }
}
