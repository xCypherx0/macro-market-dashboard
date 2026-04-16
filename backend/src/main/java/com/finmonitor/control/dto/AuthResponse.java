package com.finmonitor.control.dto;

public record AuthResponse(
    Long userId,
    String email,
    String displayName,
    String role,
    String accessToken
) {
}
