package com.jobportal.service;

import com.jobportal.dto.JobDTO;
import com.jobportal.model.Job;
import com.jobportal.repository.JobRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class JobService {

    @Autowired
    private JobRepository jobRepository;

    // Paginated job listing
    public Page<JobDTO> getAllJobs(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("postedDate").descending());
        return jobRepository.findByStatus("ACTIVE", pageable).map(JobDTO::from);
    }

    public Job getJobById(Long id) {
        return jobRepository.findById(id).orElse(null);
    }

    public JobDTO getJobDTOById(Long id) {
        return jobRepository.findById(id).map(JobDTO::from).orElse(null);
    }

    // CREATE JOB (Safe version)
    public Job createJob(Job job) {
        return jobRepository.save(job);
    }

    public Job updateJob(Long id, Job jobDetails) {

        Job job = jobRepository.findById(id).orElse(null);

        if (job == null) return null;

        job.setTitle(jobDetails.getTitle());
        job.setLocation(jobDetails.getLocation());
        job.setType(jobDetails.getType());
        job.setWorkMode(jobDetails.getWorkMode());
        job.setDescription(jobDetails.getDescription());
        job.setMinSalary(jobDetails.getMinSalary());
        job.setMaxSalary(jobDetails.getMaxSalary());
        job.setExperienceMin(jobDetails.getExperienceMin());
        job.setExperienceMax(jobDetails.getExperienceMax());
        job.setSkills(jobDetails.getSkills());
        job.setOpenings(jobDetails.getOpenings());
        job.setStatus(jobDetails.getStatus());

        return jobRepository.save(job);
    }

    public void deleteJob(Long id) {
        jobRepository.deleteById(id);
    }

    // Advanced search
    public Page<JobDTO> searchJobs(String keyword, String location, String salary,
                                   String type, String workMode, int page, int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("postedDate").descending());

        return jobRepository.advancedSearch(
                blankToNull(keyword),
                blankToNull(location),
                blankToNull(salary),
                blankToNull(type),
                blankToNull(workMode),
                pageable
        ).map(JobDTO::from);
    }

    // Job recommendations
    public List<JobDTO> getRecommendations(String keyword) {

        if (keyword == null || keyword.isBlank()) {
            return getAllJobs(0, 10).getContent();
        }

        return jobRepository.findRecommendations(keyword)
                .stream()
                .map(JobDTO::from)
                .toList();
    }

    public List<JobDTO> getJobsByCompany(Long companyId) {
        return jobRepository.findByCompanyId(companyId)
                .stream()
                .map(JobDTO::from)
                .toList();
    }

    public void incrementViewCount(Long jobId) {

        jobRepository.findById(jobId).ifPresent(job -> {

            job.setViewCount(job.getViewCount() + 1);

            jobRepository.save(job);

        });
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value;
    }
}