package com.jobportal.controller;

import com.jobportal.dto.AdminDashboardDTO;
import com.jobportal.dto.ApplicationDTO;
import com.jobportal.dto.JobDTO;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:3000")
public class AdminController {

    @Autowired private UserRepository        userRepository;
    @Autowired private JobRepository         jobRepository;
    @Autowired private ApplicationRepository applicationRepository;

    /** GET /api/admin/dashboard — platform-wide analytics */
    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardDTO> dashboard() {
        List<JobDTO> recentJobs = jobRepository
                .findTop5ByOrderByPostedDateDesc()
                .stream().map(JobDTO::from).toList();

        List<ApplicationDTO> recentApps = applicationRepository
                .findTop5ByOrderByAppliedDateDesc()
                .stream().map(ApplicationDTO::from).toList();

        AdminDashboardDTO dto = AdminDashboardDTO.builder()
                .totalUsers(userRepository.count())
                .totalJobs(jobRepository.count())
                .totalApplications(applicationRepository.count())
                .pendingApplications(applicationRepository.countByStatus("APPLIED"))
                .acceptedApplications(applicationRepository.countByStatus("HIRED"))
                .rejectedApplications(applicationRepository.countByStatus("REJECTED"))
                .recentJobs(recentJobs)
                .recentApplications(recentApps)
                .build();

        return ResponseEntity.ok(dto);
    }

    /** GET /api/admin/users — all users (safe: no passwords) */
    @GetMapping("/users")
    public ResponseEntity<?> allUsers() {
        var users = userRepository.findAll().stream().map(u -> Map.of(
                "id",        u.getId(),
                "email",     u.getEmail(),
                "fullName",  u.getFullName() != null ? u.getFullName() : "",
                "role",      u.getRole() != null ? u.getRole() : "",
                "active",    u.getActive() != null ? u.getActive() : true,
                "createdAt", u.getCreatedAt() != null ? u.getCreatedAt().toString() : ""
        )).toList();
        return ResponseEntity.ok(users);
    }

    /** GET /api/admin/jobs — all jobs */
    @GetMapping("/jobs")
    public ResponseEntity<List<JobDTO>> allJobs() {
        return ResponseEntity.ok(
                jobRepository.findAll().stream().map(JobDTO::from).toList()
        );
    }

    /** DELETE /api/admin/jobs/{id} — remove inappropriate job post */
    @DeleteMapping("/jobs/{id}")
    public ResponseEntity<?> deleteJob(@PathVariable Long id) {
        if (!jobRepository.existsById(id))
            return ResponseEntity.notFound().build();
        jobRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Job deleted successfully."));
    }

    /** GET /api/admin/applications — all applications */
    @GetMapping("/applications")
    public ResponseEntity<List<ApplicationDTO>> allApplications() {
        return ResponseEntity.ok(
                applicationRepository.findAll().stream().map(ApplicationDTO::from).toList()
        );
    }
}
