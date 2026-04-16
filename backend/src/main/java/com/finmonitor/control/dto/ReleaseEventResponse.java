package com.finmonitor.control.dto;

import java.time.LocalDateTime;

public record ReleaseEventResponse(
    Long id,
    String indicatorCode,
    String indicatorName,
    String countryCode,
    LocalDateTime scheduledAt,
    String status
) {
}
