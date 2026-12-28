package com.finsight.user_service.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record CategoryBreakdown(
    UUID categoryId,
    String categoryName,
    BigDecimal totalAmount
) {}