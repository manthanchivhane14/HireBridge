package com.jobportal.controller;

import com.jobportal.dto.ApplicationDTO;
import com.jobportal.security.JwtUtil;
import com.jobportal.service.ApplicationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = "http://localhost:3000")
public class ApplicationController {

    @Autowired private ApplicationService applicationService;
    @Autowired private JwtUtil             jwtUtil;

    /**
     * POST /api/applications/apply/{jobId}
     * Requires a PDF resume file upload. Optional cover letter.
     */
    @PostMapping(value = "/apply/{jobId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> apply(
            @PathVariable Long jobId,
            @RequestParam("resume") MultipartFile resume,
            @RequestParam(value = "coverLetter", required = false) String coverLetter,
            @RequestHeader("Authorization") String authHeader) {
        try {
            if (resume == null || resume.isEmpty())
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Resume file is required."));

            String name = resume.getOriginalFilename() != null
                    ? resume.getOriginalFilename().toLowerCase() : "";
            String ct   = resume.getContentType() != null ? resume.getContentType() : "";
            if (!name.endsWith(".pdf") && !ct.equals("application/pdf"))
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Only PDF files are accepted."));
            if (resume.getSize() > 10 * 1024 * 1024)
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "File size must not exceed 10MB."));

            Long userId = extractUserId(authHeader);
            return ResponseEntity.ok(
                    applicationService.applyToJob(userId, jobId, resume, coverLetter));

        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", e.getMessage() != null
                            ? e.getMessage() : "Failed to submit application."));
        }
    }

    /** GET /api/applications/my — jobseeker's own applications */
    @GetMapping("/my")
    public ResponseEntity<List<ApplicationDTO>> myApplications(
            @RequestHeader("Authorization") String authHeader) {
        return ResponseEntity.ok(applicationService.getApplicationsByUser(extractUserId(authHeader)));
    }

    /** GET /api/applications/job/{jobId} — all applicants for a job (EMPLOYER/ADMIN) */
    @GetMapping("/job/{jobId}")
    public ResponseEntity<List<ApplicationDTO>> byJob(@PathVariable Long jobId) {
        return ResponseEntity.ok(applicationService.getApplicationsByJob(jobId));
    }

    /** GET /api/applications/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<ApplicationDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(applicationService.getById(id));
    }

    /** PUT /api/applications/status/{id} — update status + optional feedback */
    @PutMapping("/status/{applicationId}")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long applicationId,
            @RequestBody Map<String, String> body) {
        try {
            return ResponseEntity.ok(
                    applicationService.updateStatus(applicationId, body.get("status"), body.get("feedback")));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /** PUT /api/applications/schedule-interview/{id} — schedule interview for candidate */
    @PutMapping("/schedule-interview/{applicationId}")
    public ResponseEntity<?> scheduleInterview(
            @PathVariable Long applicationId,
            @RequestBody Map<String, String> data) {
        try {
            return ResponseEntity.ok(
                    applicationService.scheduleInterview(applicationId, data.get("date"), data.get("time")));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Failed to schedule interview."));
        }
    }

    /**
     * GET /api/applications/resume/{applicationId}
     * Downloads the resume PDF. Accessible to EMPLOYER and ADMIN.
     */
    @GetMapping("/resume/{applicationId}")
    public ResponseEntity<Resource> downloadResume(@PathVariable Long applicationId) {
        try {
            ApplicationDTO app = applicationService.getById(applicationId);
            String filePath = app.getResumePath() != null ? app.getResumePath() : app.getResumeUrl();
            if (filePath == null || filePath.isBlank())
                return ResponseEntity.notFound().build();

            Path path = Paths.get(filePath);
            Resource resource = new UrlResource(path.toUri());
            if (!resource.exists() || !resource.isReadable())
                return ResponseEntity.notFound().build();

            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            "attachment; filename=\"" + path.getFileName() + "\"")
                    .body(resource);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    // ---- helper ----
    private Long extractUserId(String authHeader) {
        return jwtUtil.extractUserId(authHeader.substring(7));
    }
}
