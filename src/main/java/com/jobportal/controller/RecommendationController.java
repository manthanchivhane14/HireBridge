package com.jobportal.controller;

import com.jobportal.dto.RecommendationDTO;
import com.jobportal.security.JwtUtil;
import com.jobportal.service.RecommendationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "http://localhost:3000")
public class RecommendationController {

    @Autowired private RecommendationService recommendationService;
    @Autowired private JwtUtil               jwtUtil;

    /**
     * GET /api/jobs/recommendations
     *
     * Returns top-10 jobs ranked by skill match against the logged-in
     * user's most recently uploaded resume.
     *
     * Requires: Authorization: Bearer <token>
     *
     * Example response:
     * [
     *   { "jobId": 1, "title": "Java Backend Developer",
     *     "companyName": "TechCorp", "location": "Pune", "matchScore": 3 },
     *   { "jobId": 4, "title": "Spring Boot Engineer",
     *     "companyName": "Infosys", "location": "Bangalore", "matchScore": 2 }
     * ]
     */
    @GetMapping("/recommendations")
    public ResponseEntity<List<RecommendationDTO>> getRecommendations(
            @RequestHeader("Authorization") String authHeader) {
        Long userId = jwtUtil.extractUserId(authHeader.substring(7));
        return ResponseEntity.ok(recommendationService.recommendForUser(userId));
    }

    /**
     * GET /api/jobs/recommendations/by-skills?skills=Java,Spring Boot,Docker
     *
     * Ad-hoc recommendations by explicit comma-separated skill list.
     * Useful for profile-based recommendations without a resume on file.
     * Public — no auth required.
     */
    @GetMapping("/recommendations/by-skills")
    public ResponseEntity<List<RecommendationDTO>> getBySkills(
            @RequestParam(required = false) List<String> skills) {
        return ResponseEntity.ok(recommendationService.recommendBySkills(skills));
    }
}
