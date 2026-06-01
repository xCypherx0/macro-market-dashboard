package com.finmonitor.mediator.service;

import java.util.List;

import com.finmonitor.control.dto.AlertRuleRequest;
import com.finmonitor.control.dto.AlertRuleResponse;
import com.finmonitor.entity.model.AlertRule;
import com.finmonitor.entity.model.Indicator;
import com.finmonitor.entity.model.User;
import com.finmonitor.foundation.repository.AlertRuleRepository;
import com.finmonitor.foundation.repository.IndicatorRepository;
import com.finmonitor.foundation.repository.UserRepository;
import com.finmonitor.mediator.api.IAlertRuleService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AlertRuleServiceImpl implements IAlertRuleService {

    private final AlertRuleRepository alertRuleRepository;
    private final UserRepository userRepository;
    private final IndicatorRepository indicatorRepository;

    public AlertRuleServiceImpl(
        AlertRuleRepository alertRuleRepository,
        UserRepository userRepository,
        IndicatorRepository indicatorRepository
    ) {
        this.alertRuleRepository = alertRuleRepository;
        this.userRepository = userRepository;
        this.indicatorRepository = indicatorRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<AlertRuleResponse> findByUserId(Long userId) {
        return alertRuleRepository.findByUserId(userId).stream()
            .map(this::toResponse)
            .toList();
    }

    @Override
    public AlertRuleResponse create(Long userId, AlertRuleRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new EntityNotFoundException("User not found"));
        Indicator indicator = indicatorRepository.findById(request.indicatorId())
            .orElseThrow(() -> new EntityNotFoundException("Indicator not found"));

        AlertRule alertRule = new AlertRule(
            user,
            indicator,
            request.conditionType(),
            request.thresholdValue(),
            request.enabled()
        );

        return toResponse(alertRuleRepository.save(alertRule));
    }

    @Override
    public void delete(Long userId, Long alertRuleId) {
        AlertRule alertRule = alertRuleRepository.findById(alertRuleId)
            .orElseThrow(() -> new EntityNotFoundException("Alert rule not found"));

        if (!alertRule.getUser().getId().equals(userId)) {
            throw new EntityNotFoundException("Alert rule not found");
        }

        alertRuleRepository.delete(alertRule);
    }

    private AlertRuleResponse toResponse(AlertRule alertRule) {
        return new AlertRuleResponse(
            alertRule.getId(),
            alertRule.getIndicator().getId(),
            alertRule.getIndicator().getName(),
            alertRule.getConditionType(),
            alertRule.getThresholdValue(),
            alertRule.isEnabled()
        );
    }
}
