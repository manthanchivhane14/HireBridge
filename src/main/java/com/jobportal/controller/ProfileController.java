package com.jobportal.controller;

import com.jobportal.dto.UserProfileDTO;
import com.jobportal.model.User;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Map;

@RestController
@RequestMapping("/api/profile")
@CrossOrigin(origins = "http://localhost:3000")
public class ProfileController {

    @Autowired private UserRepository userRepository;
    @Autowired private JwtUtil        jwtUtil;

    /** GET /api/profile — returns { profile: UserProfileDTO, profileCompletion: int } */
    @GetMapping
    public ResponseEntity<?> getProfile(@RequestHeader("Authorization") String authHeader) {
        User user = resolveUser(authHeader);
        if (user == null) return ResponseEntity.notFound().build();
        UserProfileDTO dto = UserProfileDTO.from(user);
        return ResponseEntity.ok(Map.of(
                "profile",           dto,
                "profileCompletion", calcCompletion(user)
        ));
    }

    /** PUT /api/profile — returns updated UserProfileDTO (unchanged) */
    @PutMapping
    public ResponseEntity<?> updateProfile(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody UserProfileDTO dto) {

        User user = resolveUser(authHeader);
        if (user == null) return ResponseEntity.notFound().build();

        if (dto.getFirstName() != null) user.setFirstName(dto.getFirstName());
        if (dto.getLastName()  != null) user.setLastName(dto.getLastName());

        String first = user.getFirstName() != null ? user.getFirstName() : "";
        String last  = user.getLastName()  != null ? user.getLastName()  : "";
        if (!first.isBlank() || !last.isBlank()) user.setFullName((first + " " + last).trim());

        if (dto.getPhone()           != null) user.setPhone(dto.getPhone());
        if (dto.getLocation()        != null) user.setLocation(dto.getLocation());
        if (dto.getSkills()          != null) user.setSkills(dto.getSkills());
        if (dto.getExperienceYears() != null) user.setExperienceYears(dto.getExperienceYears());
        if (dto.getEducation()       != null) user.setEducation(dto.getEducation());
        if (dto.getAbout()           != null) user.setAbout(dto.getAbout());

        user.setTenthSchool(dto.getTenthSchool());
        user.setTenthPercentage(dto.getTenthPercentage());
        user.setTenthYear(dto.getTenthYear());
        user.setTwelfthCollege(dto.getTwelfthCollege());
        user.setTwelfthPercentage(dto.getTwelfthPercentage());
        user.setTwelfthYear(dto.getTwelfthYear());
        user.setDegreeName(dto.getDegreeName());
        user.setDegreeCollege(dto.getDegreeCollege());
        user.setDegreeCgpa(dto.getDegreeCgpa());
        user.setDegreeYear(dto.getDegreeYear());

        User saved = userRepository.save(user);
        UserProfileDTO result = UserProfileDTO.from(saved);
        return ResponseEntity.ok(Map.of(
                "profile",           result,
                "profileCompletion", calcCompletion(saved)
        ));
    }

    /** POST /api/profile/upload-photo — multipart image upload */
    @PostMapping("/upload-photo")
    public ResponseEntity<?> uploadPhoto(
            @RequestHeader("Authorization") String authHeader,
            @RequestParam("file") MultipartFile file) {

        User user = resolveUser(authHeader);
        if (user == null) return ResponseEntity.notFound().build();

        try {
            Path uploadDir = Paths.get("uploads/profile");
            Files.createDirectories(uploadDir);

            String ext = "";
            String original = file.getOriginalFilename();
            if (original != null && original.contains("."))
                ext = original.substring(original.lastIndexOf('.'));

            String filename = "profile_" + user.getId() + "_" + System.currentTimeMillis() + ext;
            Path dest = uploadDir.resolve(filename);
            Files.copy(file.getInputStream(), dest, StandardCopyOption.REPLACE_EXISTING);

            String imagePath = "uploads/profile/" + filename;
            user.setProfileImage(imagePath);
            userRepository.save(user);

            return ResponseEntity.ok(Map.of(
                "message",  "Photo uploaded successfully",
                "imageUrl", "/" + imagePath
            ));
        } catch (IOException e) {
            return ResponseEntity.internalServerError()
                .body(Map.of("error", "Upload failed: " + e.getMessage()));
        }
    }

    private User resolveUser(String authHeader) {
        try {
            String email = jwtUtil.extractEmail(authHeader.substring(7));
            return userRepository.findByEmail(email).orElse(null);
        } catch (Exception e) { return null; }
    }

    private int calcCompletion(User u) {
        int filled = 0;
        if (notBlank(u.getFirstName()))      filled++;
        if (notBlank(u.getLastName()))       filled++;
        if (notBlank(u.getPhone()))          filled++;
        if (notBlank(u.getLocation()))       filled++;
        if (notBlank(u.getSkills()))         filled++;
        if (u.getExperienceYears() != null)  filled++;
        if (notBlank(u.getEducation()))      filled++;
        if (notBlank(u.getAbout()))          filled++;
        return (filled * 100) / 8;
    }

    private boolean notBlank(String s) { return s != null && !s.isBlank(); }
}
