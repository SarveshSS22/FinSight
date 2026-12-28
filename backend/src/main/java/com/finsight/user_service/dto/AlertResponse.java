package com.finsight.user_service.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record AlertResponse(
    UUID id,
    String message,
    String alertType,
    Boolean isRead,
    LocalDateTime createdAt
) {}