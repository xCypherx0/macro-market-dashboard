package com.finmonitor.control.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record IndicatorHistoryPointResponse(
    LocalDate referenceDate,
    String countryCode,
    String countryName,
    BigDecimal actualValue,
    BigDecimal previousValue,
    String importance
) {
}
