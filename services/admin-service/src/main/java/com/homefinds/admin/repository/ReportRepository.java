package com.homefinds.admin.repository;

import com.homefinds.admin.entity.ReportEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReportRepository extends JpaRepository<ReportEntity, String> {
    List<ReportEntity> findAllByOrderByCreatedAtDesc();
    long countByStatus(String status);
}
