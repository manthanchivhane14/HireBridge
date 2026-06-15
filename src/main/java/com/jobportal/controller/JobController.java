package com.jobportal.controller;

import com.jobportal.dto.JobDTO;
import com.jobportal.model.Job;
import com.jobportal.service.JobService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "http://localhost:3000")
public class JobController {

    @Autowired
    private JobService jobService;

    /**
     * GET /api/jobs?page=0&size=10
     * Paginated list of active jobs.
     */
    @GetMapping
    public ResponseEntity<Page<JobDTO>> getAllJobs(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(jobService.getAllJobs(page, size));
    }

    /**
     * GET /api/jobs/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<JobDTO> getJobById(@PathVariable Long id) {
        jobService.incrementViewCount(id);
        JobDTO dto = jobService.getJobDTOById(id);
        return dto != null ? ResponseEntity.ok(dto) : ResponseEntity.notFound().build();
    }

    /**
     * POST /api/jobs  — requires EMPLOYER or ADMIN role
     */
    @PostMapping
    public ResponseEntity<JobDTO> createJob(@RequestBody Job job) {
        return ResponseEntity.ok(JobDTO.from(jobService.createJob(job)));
    }

    /**
     * PUT /api/jobs/{id}  — requires EMPLOYER or ADMIN role
     */
    @PutMapping("/{id}")
    public ResponseEntity<JobDTO> updateJob(@PathVariable Long id, @RequestBody Job job) {
        Job updated = jobService.updateJob(id, job);
        return updated != null ? ResponseEntity.ok(JobDTO.from(updated)) : ResponseEntity.notFound().build();
    }

    /**
     * DELETE /api/jobs/{id}  — requires EMPLOYER or ADMIN role
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteJob(@PathVariable Long id) {
        jobService.deleteJob(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * GET /api/jobs/search?keyword=java&location=pune&salary=10&type=Full-time&workMode=Remote&page=0&size=10
     * Advanced search with optional filters, paginated.
     */
    @GetMapping("/search")
    public ResponseEntity<Page<JobDTO>> searchJobs(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String salary,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String workMode,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(
                jobService.searchJobs(keyword, location, salary, type, workMode, page, size));
    }

    /**
     * GET /api/jobs/recommend?keyword=java
     * Returns jobs matching keyword in title, description, or skills.
     */
    @GetMapping("/recommend")
    public ResponseEntity<List<JobDTO>> recommend(
            @RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(jobService.getRecommendations(keyword));
    }

    /**
     * GET /api/jobs/company/{companyId}
     */
    @GetMapping("/company/{companyId}")
    public ResponseEntity<List<JobDTO>> getByCompany(@PathVariable Long companyId) {
        return ResponseEntity.ok(jobService.getJobsByCompany(companyId));
    }
}
