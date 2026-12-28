package com.finsight.user_service.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record BudgetResponse(
    UUID id,
    UUID categoryId,
    String categoryName,
    BigDecimal amount,
    BigDecimal spentAmount,
    BigDecimal remainingAmount,
    Integer month,
    Integer year,
    LocalDateTime createdAt
) {}