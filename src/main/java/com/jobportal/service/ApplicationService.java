package com.jobportal.service;

import com.jobportal.dto.ApplicationDTO;
import com.jobportal.model.Application;
import com.jobportal.model.Job;
import com.jobportal.model.User;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@Service
public class ApplicationService {

    @Autowired private ApplicationRepository applicationRepository;
    @Autowired private JobRepository         jobRepository;
    @Autowired private UserRepository        userRepository;
    @Autowired private EmailService          emailService;
    @Autowired private ResumeParserService   resumeParserService;

    @Value("${app.upload.dir:uploads/applications}")
    private String uploadDir;

    // POST /api/applications/apply/{jobId}
    public ApplicationDTO applyToJob(Long userId, Long jobId,
                                     MultipartFile resumeFile,
                                     String coverLetter) throws IOException {

        if (applicationRepository.existsByJobIdAndUserId(jobId, userId)) {
            throw new IllegalStateException("You have already applied for this job.");
        }

        Job  job  = jobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Job not found: " + jobId));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));

        // Save the uploaded file and parse skills from it
        String resumePath = saveResume(resumeFile, userId, jobId);
        List<String> extractedSkills = resumeParserService.parseSkillsFromFile(resumeFile);

        Application app = new Application();
        app.setJob(job);
        app.setUser(user);
        app.setResumeUrl(resumePath);
        app.setResumePath(resumePath);
        app.setCoverLetter(coverLetter);
        app.setStatus("APPLIED");

        if (!extractedSkills.isEmpty()) {
            app.setResumeSkills(resumeParserService.skillsToString(extractedSkills));
        }

        job.setApplicationCount(job.getApplicationCount() + 1);
        jobRepository.save(job);

        ApplicationDTO result = ApplicationDTO.from(applicationRepository.save(app));

        emailService.sendApplicationConfirmation(
                user.getEmail(), user.getFullName(),
                job.getTitle(),
                job.getCompany() != null ? job.getCompany().getName() : "the company");

        return result;
    }

    // GET /api/applications/my
    public List<ApplicationDTO> getApplicationsByUser(Long userId) {
        return applicationRepository.findByUserId(userId)
                .stream().map(ApplicationDTO::from).toList();
    }

    // GET /api/applications/job/{jobId}
    public List<ApplicationDTO> getApplicationsByJob(Long jobId) {
        return applicationRepository.findByJobId(jobId)
                .stream().map(ApplicationDTO::from).toList();
    }

    // PUT /api/applications/status/{applicationId}
    public ApplicationDTO updateStatus(Long applicationId, String status, String feedback) {
        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Application not found: " + applicationId));
        app.setStatus(status.toUpperCase());
        if (feedback != null && !feedback.isBlank()) {
            app.setFeedback(feedback);
        }
        ApplicationDTO result = ApplicationDTO.from(applicationRepository.save(app));

        // Send status update email (async)
        emailService.sendStatusUpdate(
                app.getUser().getEmail(),
                app.getUser().getFullName(),
                app.getJob().getTitle(),
                app.getJob().getCompany() != null ? app.getJob().getCompany().getName() : "the company",
                status);

        return result;
    }

    // PUT /api/applications/schedule-interview/{applicationId}
    public ApplicationDTO scheduleInterview(Long applicationId, String date, String time) {
        if (date == null || date.isBlank()) {
            throw new IllegalArgumentException("Interview date is required.");
        }
        if (time == null || time.isBlank()) {
            throw new IllegalArgumentException("Interview time is required.");
        }

        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Application not found: " + applicationId));

        app.setInterviewDate(date);
        app.setInterviewTime(time);
        app.setStatus("INTERVIEW");

        ApplicationDTO result = ApplicationDTO.from(applicationRepository.save(app));

        // Send interview notification email (async)
        emailService.sendStatusUpdate(
                app.getUser().getEmail(),
                app.getUser().getFullName(),
                app.getJob().getTitle(),
                app.getJob().getCompany() != null ? app.getJob().getCompany().getName() : "the company",
                "INTERVIEW");

        return result;
    }

    public ApplicationDTO getById(Long id) {
        return applicationRepository.findById(id)
                .map(ApplicationDTO::from)
                .orElseThrow(() -> new IllegalArgumentException("Application not found: " + id));
    }

    // ---- private helpers ----

    private String saveResume(MultipartFile file, Long userId, Long jobId) throws IOException {
        String filename = userId + "_" + jobId + "_" + System.currentTimeMillis() + ".pdf";
        Path dir = Paths.get(uploadDir);
        Files.createDirectories(dir);
        Path target = dir.resolve(filename);
        Files.copy(file.getInputStream(), target, java.nio.file.StandardCopyOption.REPLACE_EXISTING);
        return uploadDir + "/" + filename;
    }
}
