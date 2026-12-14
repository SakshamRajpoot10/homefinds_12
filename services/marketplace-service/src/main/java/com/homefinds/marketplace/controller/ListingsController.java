package com.homefinds.marketplace.controller;

import com.homefinds.marketplace.entity.ListingEntity;
import com.homefinds.marketplace.entity.WishlistItemEntity;
import com.homefinds.marketplace.repository.ListingRepository;
import com.homefinds.marketplace.repository.WishlistRepository;
import com.homefinds.security.AuthenticatedUser;
import jakarta.persistence.criteria.Predicate;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/listings")
public class ListingsController {

    private final ListingRepository listingRepository;
    private final WishlistRepository wishlistRepository;

    public ListingsController(ListingRepository listingRepository, WishlistRepository wishlistRepository) {
        this.listingRepository = listingRepository;
        this.wishlistRepository = wishlistRepository;
    }

    public record CreateListingRequest(
            @NotBlank @Size(min = 3, max = 140) String title,
            @NotBlank @Size(min = 10, max = 3000) String description,
            @NotBlank String category,
            @NotBlank String type,
            @DecimalMin("0") BigDecimal price,
            String rentPeriod,
            @NotBlank String condition,
            String defectsDisclosure,
            String brand,
            String material,
            String dimensions,
            @NotBlank String city,
            @NotBlank String pincode,
            @NotEmpty List<String> mediaUrls,
            String videoUrl
    ) {}

    public record UpdateListingRequest(
            String title,
            String description,
            BigDecimal price,
            String status,
            String defectsDisclosure
    ) {}

    @GetMapping
    public Map<String, Object> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int limit
    ) {
        Specification<ListingEntity> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("status"), "ACTIVE"));

            if (q != null && !q.isBlank()) {
                String like = "%" + q.trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), like),
                        cb.like(cb.lower(root.get("description")), like),
                        cb.like(cb.lower(root.get("category")), like)
                ));
            }
            if (type != null && !type.isBlank()) {
                predicates.add(cb.equal(root.get("type"), type.trim().toLowerCase(Locale.ROOT)));
            }
            if (category != null && !category.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("category")), category.trim().toLowerCase(Locale.ROOT)));
            }
            if (city != null && !city.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("city")), "%" + city.trim().toLowerCase(Locale.ROOT) + "%"));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }
            return cb.and(predicates.toArray(Predicate[]::new));
        };

        int safePage = Math.max(0, page);
        int safeLimit = Math.min(50, Math.max(1, limit));
        Page<ListingEntity> result = listingRepository.findAll(
                spec,
                PageRequest.of(safePage, safeLimit, Sort.by(Sort.Direction.DESC, "createdAt"))
        );

        return Map.of(
                "items", result.getContent().stream().map(ListingsController::toListingMap).toList(),
                "total", result.getTotalElements(),
                "page", safePage,
                "limit", safeLimit
        );
    }

    @GetMapping("/mine")
    public List<Map<String, Object>> findMine(@AuthenticationPrincipal AuthenticatedUser principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return listingRepository.findBySellerIdOrderByCreatedAtDesc(principal.id())
                .stream()
                .map(ListingsController::toListingMap)
                .toList();
    }

    @GetMapping("/wishlist")
    public List<Map<String, Object>> getWishlist(@AuthenticationPrincipal AuthenticatedUser principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        List<String> listingIds = wishlistRepository.findByUserIdOrderByCreatedAtDesc(principal.id())
                .stream()
                .map(WishlistItemEntity::getListingId)
                .toList();
        return listingRepository.findAllById(listingIds)
                .stream()
                .map(ListingsController::toListingMap)
                .toList();
    }

    @GetMapping("/{idOrSlug}")
    public Map<String, Object> findOne(@PathVariable String idOrSlug) {
        ListingEntity listing = listingRepository.findById(idOrSlug)
                .or(() -> listingRepository.findBySlug(idOrSlug))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Listing not found"));

        listing.setViewCount(listing.getViewCount() + 1);
        listingRepository.save(listing);
        return toListingMap(listing);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> create(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @Valid @RequestBody CreateListingRequest body
    ) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        ListingEntity entity = new ListingEntity();
        entity.setTitle(body.title().trim());
        entity.setSlug(slugify(body.title()) + "-" + UUID.randomUUID().toString().substring(0, 6));
        entity.setDescription(body.description().trim());
        entity.setCategory(body.category().trim());
        entity.setType(body.type().trim().toLowerCase(Locale.ROOT));
        entity.setPrice("donate".equals(entity.getType()) ? BigDecimal.ZERO : (body.price() != null ? body.price() : BigDecimal.ZERO));
        entity.setRentPeriod(body.rentPeriod());
        entity.setCondition(body.condition().trim());
        entity.setDefectsDisclosure(body.defectsDisclosure());
        entity.setBrand(body.brand());
        entity.setMaterial(body.material());
        entity.setDimensions(body.dimensions());
        entity.setCity(body.city().trim());
        entity.setPincode(body.pincode().trim());
        entity.setMediaUrls(new ArrayList<>(body.mediaUrls()));
        entity.setVideoUrl(body.videoUrl());
        entity.setSellerId(principal.id());
        entity.setSellerName(principal.name() != null ? principal.name() : "HomeFinds Neighbour");
        entity.setSellerCity(body.city().trim());
        entity.setStatus("ACTIVE");

        return toListingMap(listingRepository.save(entity));
    }

    @PatchMapping("/{id}")
    public Map<String, Object> update(
            @PathVariable String id,
            @AuthenticationPrincipal AuthenticatedUser principal,
            @RequestBody UpdateListingRequest body
    ) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        ListingEntity listing = listingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Listing not found"));

        boolean isPrivileged = "ADMIN".equals(principal.role()) || "MODERATOR".equals(principal.role()) || "SUPER_ADMIN".equals(principal.role());
        if (!listing.getSellerId().equals(principal.id()) && !isPrivileged) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed to edit this listing");
        }

        if (body.title() != null) listing.setTitle(body.title().trim());
        if (body.description() != null) listing.setDescription(body.description().trim());
        if (body.price() != null) listing.setPrice(body.price());
        if (body.status() != null) listing.setStatus(body.status());
        if (body.defectsDisclosure() != null) listing.setDefectsDisclosure(body.defectsDisclosure());

        return toListingMap(listingRepository.save(listing));
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> remove(
            @PathVariable String id,
            @AuthenticationPrincipal AuthenticatedUser principal
    ) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        ListingEntity listing = listingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Listing not found"));

        boolean isAdmin = "ADMIN".equals(principal.role()) || "SUPER_ADMIN".equals(principal.role());
        if (!listing.getSellerId().equals(principal.id()) && !isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed to delete this listing");
        }

        listingRepository.delete(listing);
        return Map.of("deleted", true);
    }

    @PostMapping("/{id}/wishlist")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> toggleWishlist(
            @PathVariable String id,
            @AuthenticationPrincipal AuthenticatedUser principal
    ) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        if (!listingRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Listing not found");
        }

        var existing = wishlistRepository.findByUserIdAndListingId(principal.id(), id);
        if (existing.isPresent()) {
            wishlistRepository.delete(existing.get());
            return Map.of("saved", false);
        }

        WishlistItemEntity item = new WishlistItemEntity();
        item.setUserId(principal.id());
        item.setListingId(id);
        wishlistRepository.save(item);
        return Map.of("saved", true);
    }

    private String slugify(String title) {
        return title.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "");
    }

    public static Map<String, Object> toListingMap(ListingEntity l) {
        List<Map<String, Object>> media = new ArrayList<>();
        for (int i = 0; i < l.getMediaUrls().size(); i++) {
            media.add(Map.of(
                    "id", l.getId() + "-m-" + i,
                    "url", l.getMediaUrls().get(i),
                    "isVideo", false
            ));
        }
        if (l.getVideoUrl() != null && !l.getVideoUrl().isBlank()) {
            media.add(Map.of(
                    "id", l.getId() + "-v",
                    "url", l.getVideoUrl(),
                    "isVideo", true
            ));
        }

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", l.getId());
        map.put("slug", l.getSlug());
        map.put("title", l.getTitle());
        map.put("description", l.getDescription());
        map.put("category", l.getCategory());
        map.put("type", l.getType());
        map.put("price", l.getPrice());
        map.put("rentPeriod", l.getRentPeriod());
        map.put("condition", l.getCondition());
        map.put("defectsDisclosure", l.getDefectsDisclosure());
        map.put("brand", l.getBrand());
        map.put("material", l.getMaterial());
        map.put("dimensions", l.getDimensions());
        map.put("city", l.getCity());
        map.put("pincode", l.getPincode());
        map.put("status", l.getStatus());
        map.put("viewCount", l.getViewCount());
        map.put("media", media);
        map.put("seller", Map.of(
                "id", l.getSellerId(),
                "name", l.getSellerName(),
                "city", l.getSellerCity() != null ? l.getSellerCity() : l.getCity(),
                "emailVerified", true,
                "isIdentityVerified", l.isSellerVerified()
        ));
        map.put("createdAt", l.getCreatedAt());
        return map;
    }
}
