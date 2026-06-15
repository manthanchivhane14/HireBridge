package com.jobportal.repository;

import com.jobportal.model.Job;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {

    // Paginated — used by GET /api/jobs
    Page<Job> findByStatus(String status, Pageable pageable);

    // Advanced search with optional filters
    @Query("""
        SELECT j FROM Job j WHERE j.status = 'ACTIVE'
        AND (:keyword IS NULL OR LOWER(j.title)       LIKE LOWER(CONCAT('%', :keyword, '%'))
                              OR LOWER(j.description) LIKE LOWER(CONCAT('%', :keyword, '%'))
                              OR LOWER(j.skills)      LIKE LOWER(CONCAT('%', :keyword, '%')))
        AND (:location IS NULL OR LOWER(j.location)   LIKE LOWER(CONCAT('%', :location, '%')))
        AND (:salary   IS NULL OR j.minSalary         LIKE CONCAT('%', :salary, '%'))
        AND (:type     IS NULL OR j.type              = :type)
        AND (:workMode IS NULL OR j.workMode          = :workMode)
        ORDER BY j.postedDate DESC
        """)
    Page<Job> advancedSearch(
            @Param("keyword")  String keyword,
            @Param("location") String location,
            @Param("salary")   String salary,
            @Param("type")     String type,
            @Param("workMode") String workMode,
            Pageable pageable
    );

    // Recommendation — keyword match across title, description, skills
    @Query("""
        SELECT j FROM Job j WHERE j.status = 'ACTIVE'
        AND (LOWER(j.title)       LIKE LOWER(CONCAT('%', :keyword, '%'))
          OR LOWER(j.description) LIKE LOWER(CONCAT('%', :keyword, '%'))
          OR LOWER(j.skills)      LIKE LOWER(CONCAT('%', :keyword, '%')))
        ORDER BY j.postedDate DESC
        """)
    List<Job> findRecommendations(@Param("keyword") String keyword);

    // Existing helpers
    List<Job> findByTitleContainingIgnoreCase(String title);
    List<Job> findByLocationContainingIgnoreCase(String location);
    List<Job> findByCompanyId(Long companyId);
    List<Job> findBySkillsContainingIgnoreCase(String skills);

    // Admin analytics
    List<Job> findTop5ByOrderByPostedDateDesc();
}
