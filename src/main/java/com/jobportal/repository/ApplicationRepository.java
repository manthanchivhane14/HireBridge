package com.jobportal.repository;

import com.jobportal.model.Application;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {

    List<Application> findByUserId(Long userId);
    List<Application> findByJobId(Long jobId);
    List<Application> findByStatus(String status);
    Optional<Application> findByJobIdAndUserId(Long jobId, Long userId);
    boolean existsByJobIdAndUserId(Long jobId, Long userId);
    long countByStatus(String status);

    // Admin analytics
    List<Application> findTop5ByOrderByAppliedDateDesc();

    // Recommendation — latest application that has extracted skills
    Optional<Application> findTopByUserIdAndResumeSkillsNotNullOrderByAppliedDateDesc(Long userId);
}
