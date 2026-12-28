package com.finsight.user_service.repository;

import com.finsight.user_service.entity.Alert;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AlertRepository extends JpaRepository<Alert, UUID> {
    List<Alert> findByUserIdOrderByCreatedAtDesc(UUID userId);
    Optional<Alert> findByIdAndUserId(UUID id, UUID userId);
    boolean existsByUserIdAndMessageAndIsReadFalse(UUID userId, String message);
}