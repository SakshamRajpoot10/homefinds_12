package com.homefinds.marketplace.controller;

import com.homefinds.marketplace.entity.ReviewEntity;
import com.homefinds.marketplace.repository.ReviewRepository;
import com.homefinds.security.AuthenticatedUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/v1/reviews")
public class ReviewsController {

    private final ReviewRepository reviewRepository;

    public ReviewsController(ReviewRepository reviewRepository) {
        this.reviewRepository = reviewRepository;
    }

    public record CreateReviewBody(
            @NotBlank String targetUserId,
            String listingId,
            @Min(1) @Max(5) int rating,
            String comment
    ) {}

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewEntity create(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @Valid @RequestBody CreateReviewBody body
    ) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        ReviewEntity review = new ReviewEntity();
        review.setReviewerId(principal.id());
        review.setReviewerName(principal.name() != null ? principal.name() : "Neighbour");
        review.setTargetUserId(body.targetUserId());
        review.setListingId(body.listingId());
        review.setRating(body.rating());
        review.setComment(body.comment());
        return reviewRepository.save(review);
    }

    @GetMapping("/user/{userId}")
    public List<ReviewEntity> forUser(@PathVariable String userId) {
        return reviewRepository.findByTargetUserIdOrderByCreatedAtDesc(userId);
    }
}
