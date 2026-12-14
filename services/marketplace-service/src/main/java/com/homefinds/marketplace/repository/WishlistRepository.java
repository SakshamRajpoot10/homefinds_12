package com.homefinds.marketplace.repository;

import com.homefinds.marketplace.entity.WishlistItemEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WishlistRepository extends JpaRepository<WishlistItemEntity, String> {
    Optional<WishlistItemEntity> findByUserIdAndListingId(String userId, String listingId);
    List<WishlistItemEntity> findByUserIdOrderByCreatedAtDesc(String userId);
}
