package com.homefinds.auth.controller;

import com.homefinds.auth.entity.UserEntity;
import com.homefinds.auth.repository.UserRepository;
import com.homefinds.security.AuthenticatedUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/users")
public class UsersController {

    private final UserRepository userRepository;

    public UsersController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public record UpdateProfileRequest(
            @Size(min = 2, max = 80) String name,
            @Size(max = 500) String bio,
            @Size(max = 30) String contact,
            @Size(max = 200) String address,
            @Size(max = 80) String city,
            @Size(max = 20) String pincode
    ) {}

    @GetMapping("/me")
    public Map<String, Object> getMe(@AuthenticationPrincipal AuthenticatedUser principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        UserEntity user = userRepository.findById(principal.id())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found"));
        return AuthController.toUserMap(user);
    }

    @PatchMapping("/me")
    public Map<String, Object> updateMe(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @Valid @RequestBody UpdateProfileRequest body
    ) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        UserEntity user = userRepository.findById(principal.id())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found"));

        if (body.name() != null) user.setName(body.name().trim());
        if (body.bio() != null) user.setBio(body.bio().trim());
        if (body.contact() != null) user.setContact(body.contact().trim());
        if (body.address() != null) user.setAddress(body.address().trim());
        if (body.city() != null) user.setCity(body.city().trim());
        if (body.pincode() != null) user.setPincode(body.pincode().trim());

        UserEntity saved = userRepository.save(user);
        return AuthController.toUserMap(saved);
    }

    @GetMapping("/{id}/summary")
    public Map<String, Object> summary(@PathVariable String id) {
        UserEntity user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return Map.of(
                "id", user.getId(),
                "name", user.getName(),
                "city", user.getCity() != null ? user.getCity() : "Local neighbour",
                "emailVerified", user.isEmailVerified(),
                "isIdentityVerified", user.isIdentityVerified()
        );
    }
}
