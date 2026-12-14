package com.homefinds.messaging.repository;

import com.homefinds.messaging.entity.ConversationEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ConversationRepository extends JpaRepository<ConversationEntity, String> {
    List<ConversationEntity> findByBuyerIdOrSellerIdOrderByUpdatedAtDesc(String buyerId, String sellerId);
    Optional<ConversationEntity> findByListingIdAndBuyerId(String listingId, String buyerId);
}
