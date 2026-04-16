package com.finmonitor.control.dto;

public record WatchlistEntryResponse(
    Long id,
    Long indicatorId,
    String indicatorCode,
    String indicatorName
) {
}
