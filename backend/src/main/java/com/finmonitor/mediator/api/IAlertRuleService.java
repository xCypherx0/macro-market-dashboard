package com.finmonitor.mediator.api;

import java.util.List;

import com.finmonitor.control.dto.AlertRuleRequest;
import com.finmonitor.control.dto.AlertRuleResponse;

public interface IAlertRuleService {

    List<AlertRuleResponse> findByUserId(Long userId);

    AlertRuleResponse create(Long userId, AlertRuleRequest request);

    void delete(Long userId, Long alertRuleId);
}
