package com.jobportal.service;

import com.jobportal.dto.RecommendationDTO;
import com.jobportal.model.Application;
import com.jobportal.model.Job;
import com.jobportal.model.User;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class RecommendationService {

    @Autowired private ApplicationRepository applicationRepository;
    @Autowired private JobRepository         jobRepository;
    @Autowired private UserRepository        userRepository;
    @Autowired private ResumeParserService   resumeParserService;

    private static final int TOP_N = 10;

    /**
     * Returns top-N job recommendations for a user.
     *
     * Skill source priority:
     *  1. User.skills (set via profile edit or resume upload)
     *  2. Most recent Application.resumeSkills (extracted at apply-time)
     *  3. Fallback: newest 5 active jobs (score = 0)
     */
    public List<RecommendationDTO> recommendForUser(Long userId) {

        // Source 1 — User.skills field (profile or resume upload)
        List<String> userSkills = userRepository.findById(userId)
                .map(User::getSkills)
                .filter(s -> s != null && !s.isBlank())
                .map(resumeParserService::skillsFromString)
                .orElse(List.of());

        // Source 2 — latest application resume skills
        if (userSkills.isEmpty()) {
            Optional<Application> latestApp = applicationRepository
                    .findTopByUserIdAndResumeSkillsNotNullOrderByAppliedDateDesc(userId);
            if (latestApp.isPresent()) {
                userSkills = resumeParserService.skillsFromString(latestApp.get().getResumeSkills());
            }
        }

        if (userSkills.isEmpty()) return fallbackRecentJobs();

        return scoreAndRank(userSkills);
    }

    /**
     * Ad-hoc recommendation by explicit skill list.
     */
    public List<RecommendationDTO> recommendBySkills(List<String> skills) {
        if (skills == null || skills.isEmpty()) return fallbackRecentJobs();
        return scoreAndRank(skills);
    }

    // ---- private ----

    private List<RecommendationDTO> scoreAndRank(List<String> userSkills) {
        List<String> normalised = userSkills.stream()
                .map(String::toLowerCase)
                .toList();

        List<Job> activeJobs = jobRepository.findByStatus("ACTIVE",
                org.springframework.data.domain.PageRequest.of(0, 200)).getContent();

        return activeJobs.stream()
                .map(job -> RecommendationDTO.from(job, computeScore(job, normalised)))
                .filter(dto -> dto.getMatchScore() > 0)
                .sorted(Comparator.comparingInt(RecommendationDTO::getMatchScore).reversed())
                .limit(TOP_N)
                .collect(Collectors.toList());
    }

    private int computeScore(Job job, List<String> normalisedSkills) {
        String haystack = String.join(" ",
                nullSafe(job.getTitle()),
                nullSafe(job.getDescription()),
                nullSafe(job.getSkills()),
                nullSafe(job.getRequirements()),
                nullSafe(job.getIndustry())
        ).toLowerCase();

        int score = 0;
        for (String skill : normalisedSkills) {
            if (haystack.contains(skill)) score++;
        }
        return score;
    }

    private List<RecommendationDTO> fallbackRecentJobs() {
        return jobRepository.findTop5ByOrderByPostedDateDesc()
                .stream()
                .map(job -> RecommendationDTO.from(job, 0))
                .collect(Collectors.toList());
    }

    private String nullSafe(String s) { return s != null ? s : ""; }
}
