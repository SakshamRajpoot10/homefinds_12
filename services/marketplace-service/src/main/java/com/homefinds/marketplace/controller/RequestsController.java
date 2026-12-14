package com.homefinds.marketplace.controller;

import com.homefinds.marketplace.entity.ListingEntity;
import com.homefinds.marketplace.entity.RequestOfferEntity;
import com.homefinds.marketplace.repository.ListingRepository;
import com.homefinds.marketplace.repository.RequestOfferRepository;
import com.homefinds.security.AuthenticatedUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/requests")
public class RequestsController {

    private final RequestOfferRepository requestRepository;
    private final ListingRepository listingRepository;

    public RequestsController(RequestOfferRepository requestRepository, ListingRepository listingRepository) {
        this.requestRepository = requestRepository;
        this.listingRepository = listingRepository;
    }

    public record CreateRequestBody(
            @NotBlank String listingId,
            BigDecimal offeredPrice,
            BigDecimal offerAmount,
            String message,
            String note
    ) {}

    public record UpdateRequestBody(@NotBlank String status) {}

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> create(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @Valid @RequestBody CreateRequestBody body
    ) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        ListingEntity listing = listingRepository.findById(body.listingId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Listing not found"));

        if (listing.getSellerId().equals(principal.id())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot request your own listing");
        }

        RequestOfferEntity req = new RequestOfferEntity();
        req.setListingId(listing.getId());
        req.setBuyerId(principal.id());
        req.setBuyerName(principal.name() != null ? principal.name() : "Buyer");
        req.setSellerId(listing.getSellerId());
        req.setSellerName(listing.getSellerName());
        req.setOfferedPrice(body.offeredPrice() != null ? body.offeredPrice() : body.offerAmount());
        req.setMessage(body.message() != null ? body.message() : body.note());
        req.setStatus("PENDING");

        return toRequestMap(requestRepository.save(req), listing);
    }

    @GetMapping("/made")
    public List<Map<String, Object>> findMade(@AuthenticationPrincipal AuthenticatedUser principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return requestRepository.findByBuyerIdOrderByCreatedAtDesc(principal.id())
                .stream()
                .map(r -> toRequestMap(r, listingRepository.findById(r.getListingId()).orElse(null)))
                .toList();
    }

    @GetMapping("/received")
    public List<Map<String, Object>> findReceived(@AuthenticationPrincipal AuthenticatedUser principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return requestRepository.findBySellerIdOrderByCreatedAtDesc(principal.id())
                .stream()
                .map(r -> toRequestMap(r, listingRepository.findById(r.getListingId()).orElse(null)))
                .toList();
    }

    @PatchMapping("/{id}")
    public Map<String, Object> updateStatus(
            @PathVariable String id,
            @AuthenticationPrincipal AuthenticatedUser principal,
            @Valid @RequestBody UpdateRequestBody body
    ) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        RequestOfferEntity req = requestRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found"));

        boolean isBuyer = req.getBuyerId().equals(principal.id());
        boolean isSeller = req.getSellerId().equals(principal.id());
        if (!isBuyer && !isSeller) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed to update this request");
        }

        if ("WITHDRAWN".equals(body.status()) && !isBuyer) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only buyer can withdraw");
        }
        if (("ACCEPTED".equals(body.status()) || "REJECTED".equals(body.status()) || "COMPLETED".equals(body.status())) && !isSeller) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only seller can accept, reject, or complete");
        }

        req.setStatus(body.status());
        RequestOfferEntity saved = requestRepository.save(req);

        ListingEntity listing = listingRepository.findById(req.getListingId()).orElse(null);
        if (listing != null) {
            if ("ACCEPTED".equals(body.status())) {
                listing.setStatus("RESERVED");
                listingRepository.save(listing);
            } else if ("COMPLETED".equals(body.status())) {
                listing.setStatus("SOLD");
                listingRepository.save(listing);
            }
        }
        return toRequestMap(saved, listing);
    }

    private Map<String, Object> toRequestMap(RequestOfferEntity r, ListingEntity l) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", r.getId());
        map.put("listingId", r.getListingId());
        map.put("buyerId", r.getBuyerId());
        map.put("sellerId", r.getSellerId());
        map.put("status", r.getStatus());
        map.put("offeredPrice", r.getOfferedPrice());
        map.put("message", r.getMessage());
        map.put("createdAt", r.getCreatedAt());
        map.put("buyer", Map.of("name", r.getBuyerName()));
        map.put("seller", Map.of("name", r.getSellerName()));
        if (l != null) {
            map.put("listing", Map.of(
                    "id", l.getId(),
                    "title", l.getTitle(),
                    "slug", l.getSlug(),
                    "price", l.getPrice(),
                    "type", l.getType(),
                    "category", l.getCategory()
            ));
        }
        return map;
    }
}
