package com.finmonitor.control.dto;

import java.math.BigDecimal;

public record AlertRuleResponse(
    Long id,
    Long indicatorId,
    String indicatorName,
    String conditionType,
    BigDecimal thresholdValue,
    boolean enabled
) {
}
