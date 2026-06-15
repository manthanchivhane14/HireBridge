package com.jobportal.controller;

import com.jobportal.dto.CompanyDTO;
import com.jobportal.dto.JobDTO;
import com.jobportal.model.Company;
import com.jobportal.service.CompanyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies")
@CrossOrigin(origins = "http://localhost:3000")
public class CompanyController {

    @Autowired private CompanyService companyService;

    /**
     * GET /api/companies
     * Public — list all companies.
     */
    @GetMapping
    public ResponseEntity<List<CompanyDTO>> getAllCompanies() {
        return ResponseEntity.ok(companyService.getAllCompanies());
    }

    /**
     * GET /api/companies/{id}
     * Public — get company profile.
     */
    @GetMapping("/{id}")
    public ResponseEntity<CompanyDTO> getById(@PathVariable Long id) {
        CompanyDTO dto = companyService.getCompanyById(id);
        return dto != null ? ResponseEntity.ok(dto) : ResponseEntity.notFound().build();
    }

    /**
     * GET /api/companies/{id}/jobs
     * Public — get all active jobs posted by this company.
     */
    @GetMapping("/{id}/jobs")
    public ResponseEntity<List<JobDTO>> getCompanyJobs(@PathVariable Long id) {
        return ResponseEntity.ok(companyService.getJobsByCompany(id));
    }

    /**
     * GET /api/companies/search?name=tech
     * Public — search companies by name.
     */
    @GetMapping("/search")
    public ResponseEntity<List<CompanyDTO>> search(@RequestParam String name) {
        return ResponseEntity.ok(companyService.searchCompanies(name));
    }

    /**
     * POST /api/companies
     * Requires EMPLOYER or ADMIN role.
     */
    @PostMapping
    public ResponseEntity<CompanyDTO> create(@RequestBody Company company) {
        return ResponseEntity.ok(companyService.createCompany(company));
    }

    /**
     * PUT /api/companies/{id}
     * Requires EMPLOYER or ADMIN role.
     */
    @PutMapping("/{id}")
    public ResponseEntity<CompanyDTO> update(@PathVariable Long id, @RequestBody Company company) {
        CompanyDTO updated = companyService.updateCompany(id, company);
        return updated != null ? ResponseEntity.ok(updated) : ResponseEntity.notFound().build();
    }
}
