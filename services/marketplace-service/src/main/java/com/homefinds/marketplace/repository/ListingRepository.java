package com.homefinds.marketplace.repository;

import com.homefinds.marketplace.entity.ListingEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;

public interface ListingRepository extends JpaRepository<ListingEntity, String>, JpaSpecificationExecutor<ListingEntity> {
    Optional<ListingEntity> findBySlug(String slug);
    List<ListingEntity> findBySellerIdOrderByCreatedAtDesc(String sellerId);
}
