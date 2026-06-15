package com.jobportal.service;

import com.jobportal.model.Review;
import com.jobportal.repository.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ReviewService {
    @Autowired
    private ReviewRepository reviewRepository;
    
    public List<Review> getReviewsByCompany(Long companyId) {
        return reviewRepository.findByCompanyId(companyId);
    }
    
    public List<Review> getReviewsByUser(Long userId) {
        return reviewRepository.findByUserId(userId);
    }
    
    public Review createReview(Review review) {
        return reviewRepository.save(review);
    }
}
