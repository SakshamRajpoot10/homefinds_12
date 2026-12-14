package com.homefinds.marketplace.repository;

import com.homefinds.marketplace.entity.ReviewEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<ReviewEntity, String> {
    List<ReviewEntity> findByTargetUserIdOrderByCreatedAtDesc(String targetUserId);
}
