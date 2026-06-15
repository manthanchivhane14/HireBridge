package com.jobportal.controller;

import com.jobportal.model.User;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.JwtUtil;
import com.jobportal.service.ResumeService;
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
@RequestMapping("/api/resume")
@CrossOrigin(origins = "http://localhost:3000")
public class ResumeController {

    @Autowired private ResumeService  resumeService;
    @Autowired private UserRepository userRepository;
    @Autowired private JwtUtil        jwtUtil;

    /** POST /api/resume/upload */
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadResume(
            @RequestParam("file") MultipartFile file,
            @RequestHeader("Authorization") String authHeader) {
        try {
            Long userId = jwtUtil.extractUserId(authHeader.substring(7));
            String path = resumeService.uploadResume(userId, file);
            List<String> skills = resumeService.extractSkillsForUser(userId);
            return ResponseEntity.ok(Map.of(
                    "message", "Resume uploaded successfully.",
                    "path",    path,
                    "skills",  skills
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Upload failed. Please try again."));
        }
    }

    /** GET /api/resume/skills */
    @GetMapping("/skills")
    public ResponseEntity<List<String>> getExtractedSkills(
            @RequestHeader("Authorization") String authHeader) {
        Long userId = jwtUtil.extractUserId(authHeader.substring(7));
        return ResponseEntity.ok(resumeService.extractSkillsForUser(userId));
    }

    /**
     * GET /api/resume/file?token=<jwt>
     * Streams the user's resume PDF inline — used by the Profile page iframe.
     * Token is accepted as a query param because iframes cannot send headers.
     */
    @GetMapping("/file")
    public ResponseEntity<Resource> getResumeFile(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam(value = "token", required = false) String tokenParam) {
        try {
            String token = null;
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                token = authHeader.substring(7);
            } else if (tokenParam != null) {
                token = tokenParam;
            }

            if (token == null || !jwtUtil.isTokenValid(token)) {
                return ResponseEntity.status(401).build();
            }

            Long userId = jwtUtil.extractUserId(token);
            User user   = userRepository.findById(userId).orElse(null);

            if (user == null || user.getResumePath() == null || user.getResumePath().isBlank()) {
                System.out.println("[ResumeController] No resume path found for userId=" + userId);
                return ResponseEntity.notFound().build();
            }

            // Resolve to absolute path — relative paths depend on JVM working dir
            Path path = Paths.get(user.getResumePath());
            if (!path.isAbsolute()) {
                path = Paths.get(System.getProperty("user.dir")).resolve(path);
            }
            System.out.println("[ResumeController] Serving resume from: " + path.toAbsolutePath());

            Resource resource = new UrlResource(path.toUri());

            if (!resource.exists() || !resource.isReadable()) {
                System.out.println("[ResumeController] File not found or not readable: " + path.toAbsolutePath());
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"resume.pdf\"")
                    .header(HttpHeaders.CACHE_CONTROL, "no-cache, no-store, must-revalidate")
                    .header("X-Frame-Options", "SAMEORIGIN")
                    .body(resource);

        } catch (Exception e) {
            System.out.println("[ResumeController] Error serving resume: " + e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }
}
