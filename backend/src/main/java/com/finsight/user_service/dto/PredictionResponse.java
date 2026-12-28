package com.finsight.user_service.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public record PredictionResponse(
    UUID id,
    BigDecimal predictedAmount,
    String predictionType,
    LocalDate predictionDate,
    LocalDateTime createdAt
) {}