package com.homefinds.messaging.controller;

import com.homefinds.messaging.entity.ConversationEntity;
import com.homefinds.messaging.entity.MessageEntity;
import com.homefinds.messaging.repository.ConversationRepository;
import com.homefinds.messaging.repository.MessageRepository;
import com.homefinds.security.AuthenticatedUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/conversations")
public class ChatController {

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final RestClient restClient = RestClient.create();
    private final String marketplaceUrl;

    public ChatController(
            ConversationRepository conversationRepository,
            MessageRepository messageRepository,
            SimpMessagingTemplate messagingTemplate,
            @Value("${homefinds.marketplace-url:http://localhost:8082}") String marketplaceUrl
    ) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.messagingTemplate = messagingTemplate;
        this.marketplaceUrl = marketplaceUrl;
    }

    public record StartConversationBody(@NotBlank String listingId, String initialMessage) {}
    public record SendMessageBody(@NotBlank String body) {}

    @GetMapping
    public List<Map<String, Object>> list(@AuthenticationPrincipal AuthenticatedUser principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return conversationRepository.findByBuyerIdOrSellerIdOrderByUpdatedAtDesc(principal.id(), principal.id())
                .stream()
                .map(this::toConversationMap)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @SuppressWarnings("unchecked")
    public Map<String, Object> start(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @Valid @RequestBody StartConversationBody body
    ) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        Map<String, Object> listing;
        try {
            listing = restClient.get()
                    .uri(marketplaceUrl + "/api/v1/listings/" + body.listingId())
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Listing not found");
        }

        if (listing == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Listing not found");
        }

        Map<String, Object> seller = (Map<String, Object>) listing.get("seller");
        String sellerId = String.valueOf(seller.get("id"));
        String sellerName = String.valueOf(seller.get("name"));

        if (sellerId.equals(principal.id())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot start conversation with yourself");
        }

        ConversationEntity conv = conversationRepository
                .findByListingIdAndBuyerId(body.listingId(), principal.id())
                .orElseGet(() -> {
                    ConversationEntity c = new ConversationEntity();
                    c.setListingId(body.listingId());
                    c.setListingTitle(String.valueOf(listing.get("title")));
                    c.setListingSlug(String.valueOf(listing.get("slug")));
                    c.setBuyerId(principal.id());
                    c.setBuyerName(principal.name() != null ? principal.name() : "Buyer");
                    c.setSellerId(sellerId);
                    c.setSellerName(sellerName);
                    return conversationRepository.save(c);
                });

        if (body.initialMessage() != null && !body.initialMessage().isBlank()) {
            saveAndBroadcast(conv, principal.id(), body.initialMessage().trim());
        }

        return Map.of("conversation", toConversationMap(conv));
    }

    @GetMapping("/{id}/messages")
    public List<MessageEntity> messages(
            @PathVariable String id,
            @AuthenticationPrincipal AuthenticatedUser principal
    ) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        ConversationEntity conv = conversationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Conversation not found"));

        if (!conv.getBuyerId().equals(principal.id()) && !conv.getSellerId().equals(principal.id())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not part of this conversation");
        }

        List<MessageEntity> msgs = messageRepository.findByConversationIdOrderByCreatedAtAsc(id);
        msgs.stream()
                .filter(m -> !m.getSenderId().equals(principal.id()) && !m.isRead())
                .forEach(m -> {
                    m.setRead(true);
                    messageRepository.save(m);
                });
        return msgs;
    }

    @PostMapping("/{id}/messages")
    @ResponseStatus(HttpStatus.CREATED)
    public MessageEntity send(
            @PathVariable String id,
            @AuthenticationPrincipal AuthenticatedUser principal,
            @Valid @RequestBody SendMessageBody body
    ) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        ConversationEntity conv = conversationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Conversation not found"));

        if (!conv.getBuyerId().equals(principal.id()) && !conv.getSellerId().equals(principal.id())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not part of this conversation");
        }

        return saveAndBroadcast(conv, principal.id(), body.body().trim());
    }

    private MessageEntity saveAndBroadcast(ConversationEntity conv, String senderId, String text) {
        MessageEntity msg = new MessageEntity();
        msg.setConversationId(conv.getId());
        msg.setSenderId(senderId);
        msg.setBody(text);
        MessageEntity saved = messageRepository.save(msg);
        conversationRepository.save(conv);
        messagingTemplate.convertAndSend("/topic/conversations/" + conv.getId(), saved);
        return saved;
    }

    private Map<String, Object> toConversationMap(ConversationEntity c) {
        return Map.of(
                "id", c.getId(),
                "listingId", c.getListingId(),
                "buyerId", c.getBuyerId(),
                "sellerId", c.getSellerId(),
                "listing", Map.of("title", c.getListingTitle(), "slug", c.getListingSlug()),
                "buyer", Map.of("id", c.getBuyerId(), "name", c.getBuyerName()),
                "seller", Map.of("id", c.getSellerId(), "name", c.getSellerName()),
                "updatedAt", c.getUpdatedAt()
        );
    }
}
