package com.homefinds.admin.controller;

import com.homefinds.admin.entity.ReportEntity;
import com.homefinds.admin.repository.ReportRepository;
import com.homefinds.security.AuthenticatedUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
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

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class AdminController {

    private final ReportRepository reportRepository;
    private final JdbcTemplate jdbcTemplate;

    public AdminController(ReportRepository reportRepository, JdbcTemplate jdbcTemplate) {
        this.reportRepository = reportRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    public record CreateReportBody(
            @NotBlank String targetType,
            @NotBlank String targetId,
            @NotBlank String reason,
            @NotBlank String details
    ) {}

    public record UpdateReportBody(@NotBlank String status, String resolution) {}
    public record SuspendBody(boolean suspended) {}

    @PostMapping("/reports")
    @ResponseStatus(HttpStatus.CREATED)
    public ReportEntity submitReport(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @Valid @RequestBody CreateReportBody body
    ) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        ReportEntity report = new ReportEntity();
        report.setTargetType(body.targetType());
        report.setTargetId(body.targetId());
        report.setReason(body.reason().trim());
        report.setDetails(body.details().trim());
        report.setReporterId(principal.id());
        report.setReporterName(principal.name() != null ? principal.name() : "Member");
        report.setReporterEmail(principal.email() != null ? principal.email() : "");
        return reportRepository.save(report);
    }

    @GetMapping("/admin/analytics")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public Map<String, Object> analytics() {
        long sellCount = countListingsByType("sell");
        long rentCount = countListingsByType("rent");
        long donateCount = countListingsByType("donate");
        long usersCount = countTable("hf_users");
        long openReportsCount = reportRepository.countByStatus("OPEN");

        return Map.of(
                "sellCount", sellCount,
                "rentCount", rentCount,
                "donateCount", donateCount,
                "usersCount", usersCount,
                "openReportsCount", openReportsCount
        );
    }

    @GetMapping("/admin/users")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public List<Map<String, Object>> listUsers() {
        return jdbcTemplate.query(
                """
                SELECT u.id, u.name, u.email, u.role, u.city, u.is_suspended,
                       (SELECT COUNT(*) FROM hf_listings l WHERE l.seller_id = u.id) AS listing_count
                FROM hf_users u
                ORDER BY u.created_at DESC
                LIMIT 100
                """,
                (rs, rowNum) -> Map.of(
                        "id", rs.getString("id"),
                        "name", rs.getString("name"),
                        "email", rs.getString("email"),
                        "role", rs.getString("role"),
                        "city", rs.getString("city") != null ? rs.getString("city") : "",
                        "isSuspended", rs.getBoolean("is_suspended"),
                        "_count", Map.of("listings", rs.getLong("listing_count"))
                )
        );
    }

    @PatchMapping("/admin/users/{id}/suspend")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public Map<String, Object> suspendUser(@PathVariable String id, @RequestBody SuspendBody body) {
        int updated = jdbcTemplate.update(
                "UPDATE hf_users SET is_suspended = ? WHERE id = ?",
                body.suspended(),
                id
        );
        if (updated == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
        return Map.of("id", id, "isSuspended", body.suspended());
    }

    @GetMapping("/admin/reports")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'MODERATOR')")
    public List<Map<String, Object>> listReports() {
        return reportRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(r -> Map.<String, Object>of(
                        "id", r.getId(),
                        "targetType", r.getTargetType(),
                        "targetId", r.getTargetId(),
                        "reason", r.getReason(),
                        "details", r.getDetails(),
                        "status", r.getStatus(),
                        "reporter", Map.of("name", r.getReporterName(), "email", r.getReporterEmail())
                ))
                .toList();
    }

    @PatchMapping("/admin/reports/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'MODERATOR')")
    public ReportEntity updateReport(@PathVariable String id, @Valid @RequestBody UpdateReportBody body) {
        ReportEntity report = reportRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Report not found"));
        report.setStatus(body.status());
        if (body.resolution() != null) {
            report.setResolution(body.resolution());
        }
        return reportRepository.save(report);
    }

    private long countListingsByType(String type) {
        try {
            Long count = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM hf_listings WHERE type = ?",
                    Long.class,
                    type
            );
            return count != null ? count : 0L;
        } catch (Exception ex) {
            return 0L;
        }
    }

    private long countTable(String table) {
        try {
            Long count = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM " + table, Long.class);
            return count != null ? count : 0L;
        } catch (Exception ex) {
            return 0L;
        }
    }
}
