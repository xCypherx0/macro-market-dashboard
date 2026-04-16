package com.finmonitor.control.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AlertRuleRequest(
    @NotNull Long indicatorId,
    @NotBlank String conditionType,
    @NotNull BigDecimal thresholdValue,
    boolean enabled
) {
}
