package com.finsight.user_service.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record CategoryResponse(
    UUID id,
    String name,
    String type,
    LocalDateTime createdAt
) {}