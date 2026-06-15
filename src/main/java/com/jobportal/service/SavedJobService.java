package com.jobportal.service;

import com.jobportal.dto.SavedJobDTO;
import com.jobportal.model.Job;
import com.jobportal.model.SavedJob;
import com.jobportal.model.User;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.SavedJobRepository;
import com.jobportal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class SavedJobService {

    @Autowired private SavedJobRepository savedJobRepository;
    @Autowired private JobRepository      jobRepository;
    @Autowired private UserRepository     userRepository;

    // POST /api/saved-jobs/{jobId}
    public SavedJobDTO saveJob(Long userId, Long jobId) {
        if (savedJobRepository.findByUserIdAndJobId(userId, jobId).isPresent()) {
            throw new IllegalStateException("Job already saved.");
        }
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Job not found: " + jobId));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));

        SavedJob saved = new SavedJob();
        saved.setJob(job);
        saved.setUser(user);
        return SavedJobDTO.from(savedJobRepository.save(saved));
    }

    // GET /api/saved-jobs/my
    public List<SavedJobDTO> getSavedJobsByUser(Long userId) {
        return savedJobRepository.findByUserId(userId)
                .stream().map(SavedJobDTO::from).toList();
    }

    // DELETE /api/saved-jobs/{id}
    public void removeSavedJob(Long savedJobId, Long userId) {
        SavedJob saved = savedJobRepository.findById(savedJobId)
                .orElseThrow(() -> new IllegalArgumentException("Saved job not found: " + savedJobId));
        if (!saved.getUser().getId().equals(userId)) {
            throw new SecurityException("Not authorized to remove this saved job.");
        }
        savedJobRepository.deleteById(savedJobId);
    }

    // DELETE by jobId (toggle unsave)
    @Transactional
    public void unsaveByJobId(Long userId, Long jobId) {
        savedJobRepository.deleteByUserIdAndJobId(userId, jobId);
    }

    public boolean isSaved(Long userId, Long jobId) {
        return savedJobRepository.findByUserIdAndJobId(userId, jobId).isPresent();
    }
}
