package com.finsight.user_service.dto;

public record AuthResponse(
    String token,
    UserResponse user
) {}