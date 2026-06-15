package com.jobportal.service;

import com.jobportal.model.JobSeekerProfile;
import com.jobportal.repository.JobSeekerProfileRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ProfileService {
    @Autowired
    private JobSeekerProfileRepository profileRepository;
    
    public JobSeekerProfile getProfileByUserId(Long userId) {
        return profileRepository.findByUserId(userId).orElse(null);
    }
    
    public JobSeekerProfile createOrUpdateProfile(JobSeekerProfile profile) {
        return profileRepository.save(profile);
    }
}
