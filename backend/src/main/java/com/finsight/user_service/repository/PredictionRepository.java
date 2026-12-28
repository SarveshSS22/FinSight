package com.finsight.user_service.repository;

import com.finsight.user_service.entity.Prediction;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PredictionRepository extends JpaRepository<Prediction, UUID> {
    List<Prediction> findByUserIdOrderByPredictionDateDescCreatedAtDesc(UUID userId);
    Optional<Prediction> findByUserIdAndPredictionTypeAndPredictionDate(
        UUID userId, String predictionType, LocalDate predictionDate
    );
}