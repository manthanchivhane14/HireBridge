package com.jobportal.controller;

import com.jobportal.dto.SavedJobDTO;
import com.jobportal.security.JwtUtil;
import com.jobportal.service.SavedJobService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/saved-jobs")
@CrossOrigin(origins = "http://localhost:3000")
public class SavedJobController {

    @Autowired private SavedJobService savedJobService;
    @Autowired private JwtUtil         jwtUtil;

    /**
     * POST /api/saved-jobs/{jobId}
     * Saves a job for the logged-in user.
     */
    @PostMapping("/{jobId}")
    public ResponseEntity<?> saveJob(
            @PathVariable Long jobId,
            @RequestHeader("Authorization") String authHeader) {
        try {
            Long userId = extractUserId(authHeader);
            return ResponseEntity.ok(savedJobService.saveJob(userId, jobId));
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * GET /api/saved-jobs/my
     * Returns all saved jobs for the logged-in user.
     */
    @GetMapping("/my")
    public ResponseEntity<List<SavedJobDTO>> mySavedJobs(
            @RequestHeader("Authorization") String authHeader) {
        Long userId = extractUserId(authHeader);
        return ResponseEntity.ok(savedJobService.getSavedJobsByUser(userId));
    }

    /**
     * DELETE /api/saved-jobs/{id}
     * Removes a saved job by its saved-job record ID.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> removeSavedJob(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {
        try {
            Long userId = extractUserId(authHeader);
            savedJobService.removeSavedJob(id, userId);
            return ResponseEntity.ok(Map.of("message", "Job removed from saved list."));
        } catch (SecurityException e) {
            return ResponseEntity.status(403).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * DELETE /api/saved-jobs/job/{jobId}
     * Toggle-unsave by job ID (convenient for frontend toggle buttons).
     */
    @DeleteMapping("/job/{jobId}")
    public ResponseEntity<?> unsaveByJobId(
            @PathVariable Long jobId,
            @RequestHeader("Authorization") String authHeader) {
        Long userId = extractUserId(authHeader);
        savedJobService.unsaveByJobId(userId, jobId);
        return ResponseEntity.ok(Map.of("message", "Job unsaved."));
    }

    /**
     * GET /api/saved-jobs/check/{jobId}
     * Returns whether the logged-in user has saved this job.
     */
    @GetMapping("/check/{jobId}")
    public ResponseEntity<?> isSaved(
            @PathVariable Long jobId,
            @RequestHeader("Authorization") String authHeader) {
        Long userId = extractUserId(authHeader);
        return ResponseEntity.ok(Map.of("saved", savedJobService.isSaved(userId, jobId)));
    }

    private Long extractUserId(String authHeader) {
        return jwtUtil.extractUserId(authHeader.substring(7));
    }
}
