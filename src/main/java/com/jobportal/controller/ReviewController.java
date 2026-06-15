package com.jobportal.controller;

import com.jobportal.model.Review;
import com.jobportal.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "http://localhost:3000")
public class ReviewController {
    @Autowired
    private ReviewService reviewService;
    
    @GetMapping("/company/{companyId}")
    public List<Review> getCompanyReviews(@PathVariable Long companyId) {
        return reviewService.getReviewsByCompany(companyId);
    }
    
    @PostMapping
    public Review createReview(@RequestBody Review review) {
        return reviewService.createReview(review);
    }
    
    @GetMapping("/user/{userId}")
    public List<Review> getUserReviews(@PathVariable Long userId) {
        return reviewService.getReviewsByUser(userId);
    }
}
