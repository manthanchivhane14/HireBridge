package com.jobportal.dto;

import com.jobportal.model.User;
import lombok.Data;

@Data
public class UserProfileDTO {

    private Long    id;
    private String  email;
    private String  fullName;
    private String  firstName;
    private String  lastName;
    private String  phone;
    private String  role;
    private String  location;
    private String  skills;
    private Integer experienceYears;
    private String  education;
    private String  about;
    private String  profileImage;
    private String  resumePath;
    private Integer profileCompletion;

    // 10th
    private String  tenthSchool;
    private Double  tenthPercentage;
    private Integer tenthYear;

    // 12th
    private String  twelfthCollege;
    private Double  twelfthPercentage;
    private Integer twelfthYear;

    // Degree
    private String  degreeName;
    private String  degreeCollege;
    private Double  degreeCgpa;
    private Integer degreeYear;

    public static UserProfileDTO from(User u) {
        UserProfileDTO dto = new UserProfileDTO();
        dto.setId(u.getId());
        dto.setEmail(u.getEmail());
        dto.setFullName(u.getFullName());
        dto.setFirstName(u.getFirstName());
        dto.setLastName(u.getLastName());
        dto.setPhone(u.getPhone());
        dto.setRole(u.getRole());
        dto.setLocation(u.getLocation());
        dto.setSkills(u.getSkills());
        dto.setExperienceYears(u.getExperienceYears());
        dto.setEducation(u.getEducation());
        dto.setAbout(u.getAbout());
        dto.setProfileImage(u.getProfileImage());
        dto.setResumePath(u.getResumePath());

        dto.setTenthSchool(u.getTenthSchool());
        dto.setTenthPercentage(u.getTenthPercentage());
        dto.setTenthYear(u.getTenthYear());

        dto.setTwelfthCollege(u.getTwelfthCollege());
        dto.setTwelfthPercentage(u.getTwelfthPercentage());
        dto.setTwelfthYear(u.getTwelfthYear());

        dto.setDegreeName(u.getDegreeName());
        dto.setDegreeCollege(u.getDegreeCollege());
        dto.setDegreeCgpa(u.getDegreeCgpa());
        dto.setDegreeYear(u.getDegreeYear());

        return dto;
    }
}
