package com.homefinds.auth.controller;

import com.homefinds.auth.entity.UserEntity;
import com.homefinds.auth.repository.UserRepository;
import com.homefinds.security.AuthenticatedUser;
import com.homefinds.security.JwtAuthFilter;
import com.homefinds.security.JwtService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final boolean cookieSecure;
    private final String cookieSameSite;

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            @Value("${homefinds.cookie.secure:false}") boolean cookieSecure,
            @Value("${homefinds.cookie.same-site:Lax}") String cookieSameSite
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.cookieSecure = cookieSecure;
        this.cookieSameSite = cookieSameSite;
    }

    public record RegisterRequest(
            @NotBlank @Size(min = 2, max = 80) String name,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8, max = 128) String password
    ) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    @PostMapping("/register")
    public Map<String, Object> register(@Valid @RequestBody RegisterRequest body, HttpServletResponse response) {
        if (userRepository.existsByEmailIgnoreCase(body.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }

        UserEntity user = new UserEntity();
        user.setName(body.name().trim());
        user.setEmail(body.email().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(body.password()));
        user.setRole("USER");
        UserEntity saved = userRepository.save(user);

        String token = issueCookie(saved, response);
        return Map.of("token", token, "user", toUserMap(saved));
    }

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody LoginRequest body, HttpServletResponse response) {
        UserEntity user = userRepository.findByEmailIgnoreCase(body.email().trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!passwordEncoder.matches(body.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        if (user.isSuspended()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account is suspended");
        }

        String token = issueCookie(user, response);
        return Map.of("token", token, "user", toUserMap(user));
    }

    @PostMapping("/logout")
    public Map<String, Object> logout(HttpServletResponse response) {
        Cookie cookie = new Cookie(JwtAuthFilter.ACCESS_COOKIE_NAME, "");
        cookie.setHttpOnly(true);
        cookie.setSecure(cookieSecure);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        cookie.setAttribute("SameSite", cookieSameSite);
        response.addCookie(cookie);
        return Map.of("success", true);
    }

    @GetMapping("/session")
    public Map<String, Object> session(@AuthenticationPrincipal AuthenticatedUser principal) {
        if (principal == null) {
            Map<String, Object> empty = new LinkedHashMap<>();
            empty.put("user", null);
            return empty;
        }
        return userRepository.findById(principal.id())
                .map(u -> Map.<String, Object>of("user", toUserMap(u)))
                .orElseGet(() -> {
                    Map<String, Object> empty = new LinkedHashMap<>();
                    empty.put("user", null);
                    return empty;
                });
    }

    @PostMapping("/2fa/toggle")
    public Map<String, Object> toggleTwoFactor(@AuthenticationPrincipal AuthenticatedUser principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        UserEntity user = userRepository.findById(principal.id())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found"));
        user.setTwoFactorEnabled(!user.isTwoFactorEnabled());
        UserEntity saved = userRepository.save(user);
        return Map.of("twoFactorEnabled", saved.isTwoFactorEnabled());
    }

    private String issueCookie(UserEntity user, HttpServletResponse response) {
        String token = jwtService.generateToken(
                new AuthenticatedUser(user.getId(), user.getEmail(), user.getName(), user.getRole())
        );
        Cookie cookie = new Cookie(JwtAuthFilter.ACCESS_COOKIE_NAME, token);
        cookie.setHttpOnly(true);
        cookie.setSecure(cookieSecure);
        cookie.setPath("/");
        cookie.setMaxAge(7 * 24 * 60 * 60);
        cookie.setAttribute("SameSite", cookieSameSite);
        response.addCookie(cookie);
        return token;
    }

    public static Map<String, Object> toUserMap(UserEntity u) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", u.getId());
        map.put("name", u.getName());
        map.put("username", u.getUsername());
        map.put("email", u.getEmail());
        map.put("emailVerified", u.isEmailVerified());
        map.put("bio", u.getBio());
        map.put("contact", u.getContact());
        map.put("address", u.getAddress());
        map.put("city", u.getCity());
        map.put("pincode", u.getPincode());
        map.put("role", u.getRole());
        map.put("twoFactorEnabled", u.isTwoFactorEnabled());
        map.put("isPhoneVerified", u.isPhoneVerified());
        map.put("isIdentityVerified", u.isIdentityVerified());
        map.put("isSuspended", u.isSuspended());
        map.put("createdAt", u.getCreatedAt());
        return map;
    }
}
