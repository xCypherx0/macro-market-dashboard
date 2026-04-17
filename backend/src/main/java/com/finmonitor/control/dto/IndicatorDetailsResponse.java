package com.finmonitor.control.dto;

import java.util.List;

public record IndicatorDetailsResponse(
    Long id,
    String code,
    String name,
    String category,
    String unit,
    String description,
    List<IndicatorHistoryPointResponse> history,
    List<ReleaseEventResponse> upcomingReleases
) {
}
