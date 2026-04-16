package com.finmonitor.control.dto;

public record IndicatorResponse(
    Long id,
    String code,
    String name,
    String category,
    String unit
) {
}
