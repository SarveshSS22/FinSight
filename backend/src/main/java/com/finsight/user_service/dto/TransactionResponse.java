package com.finsight.user_service.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public record TransactionResponse(
    UUID id,
    UUID categoryId,
    BigDecimal amount,
    String type,
    String description,
    LocalDate transactionDate,
    LocalDateTime createdAt
) {}