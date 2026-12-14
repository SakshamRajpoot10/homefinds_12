package com.homefinds.marketplace.repository;

import com.homefinds.marketplace.entity.RequestOfferEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RequestOfferRepository extends JpaRepository<RequestOfferEntity, String> {
    List<RequestOfferEntity> findByBuyerIdOrderByCreatedAtDesc(String buyerId);
    List<RequestOfferEntity> findBySellerIdOrderByCreatedAtDesc(String sellerId);
}
