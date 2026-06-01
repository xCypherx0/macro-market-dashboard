package com.finmonitor.mediator.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import com.finmonitor.control.dto.AlertRuleRequest;
import com.finmonitor.entity.model.AlertRule;
import com.finmonitor.entity.model.Indicator;
import com.finmonitor.entity.model.User;
import com.finmonitor.entity.model.UserRole;
import com.finmonitor.foundation.repository.AlertRuleRepository;
import com.finmonitor.foundation.repository.IndicatorRepository;
import com.finmonitor.foundation.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class AlertRuleServiceImplTest {

    @Mock
    private AlertRuleRepository alertRuleRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private IndicatorRepository indicatorRepository;

    @InjectMocks
    private AlertRuleServiceImpl alertRuleService;

    @Test
    void shouldMapUserAlertRules() {
        User user = new User("analyst@example.com", "hash", "Analyst", UserRole.ROLE_USER);
        Indicator indicator = new Indicator("CPI", "Consumer Price Index", "Inflation", "%", "Inflation gauge");
        ReflectionTestUtils.setField(indicator, "id", 2L);
        AlertRule alertRule = new AlertRule(user, indicator, "GREATER_THAN", new BigDecimal("3.5"), true);
        ReflectionTestUtils.setField(alertRule, "id", 10L);

        when(alertRuleRepository.findByUserId(7L)).thenReturn(List.of(alertRule));

        var result = alertRuleService.findByUserId(7L);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).id()).isEqualTo(10L);
        assertThat(result.get(0).indicatorId()).isEqualTo(2L);
        assertThat(result.get(0).indicatorName()).isEqualTo("Consumer Price Index");
        assertThat(result.get(0).conditionType()).isEqualTo("GREATER_THAN");
        assertThat(result.get(0).thresholdValue()).isEqualByComparingTo("3.5");
        assertThat(result.get(0).enabled()).isTrue();
    }

    @Test
    void shouldCreateAlertRule() {
        User user = new User("analyst@example.com", "hash", "Analyst", UserRole.ROLE_USER);
        Indicator indicator = new Indicator("PPI", "Producer Price Index", "Inflation", "%", "PPI");
        ReflectionTestUtils.setField(indicator, "id", 6L);
        AlertRuleRequest request = new AlertRuleRequest(6L, "LESS_THAN", new BigDecimal("1.2"), false);

        when(userRepository.findById(3L)).thenReturn(Optional.of(user));
        when(indicatorRepository.findById(6L)).thenReturn(Optional.of(indicator));
        when(alertRuleRepository.save(any(AlertRule.class))).thenAnswer(invocation -> {
            AlertRule saved = invocation.getArgument(0);
            ReflectionTestUtils.setField(saved, "id", 15L);
            return saved;
        });

        var response = alertRuleService.create(3L, request);

        assertThat(response.id()).isEqualTo(15L);
        assertThat(response.indicatorId()).isEqualTo(6L);
        assertThat(response.indicatorName()).isEqualTo("Producer Price Index");
        assertThat(response.conditionType()).isEqualTo("LESS_THAN");
        assertThat(response.thresholdValue()).isEqualByComparingTo("1.2");
        assertThat(response.enabled()).isFalse();
    }

    @Test
    void shouldFailToCreateAlertRuleWhenUserMissing() {
        AlertRuleRequest request = new AlertRuleRequest(6L, "LESS_THAN", new BigDecimal("1.2"), false);

        when(userRepository.findById(3L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> alertRuleService.create(3L, request))
            .isInstanceOf(EntityNotFoundException.class)
            .hasMessage("User not found");
    }

    @Test
    void shouldFailToCreateAlertRuleWhenIndicatorMissing() {
        User user = new User("analyst@example.com", "hash", "Analyst", UserRole.ROLE_USER);
        AlertRuleRequest request = new AlertRuleRequest(6L, "LESS_THAN", new BigDecimal("1.2"), false);

        when(userRepository.findById(3L)).thenReturn(Optional.of(user));
        when(indicatorRepository.findById(6L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> alertRuleService.create(3L, request))
            .isInstanceOf(EntityNotFoundException.class)
            .hasMessage("Indicator not found");
    }

    @Test
    void shouldDeleteOwnAlertRule() {
        User user = new User("analyst@example.com", "hash", "Analyst", UserRole.ROLE_USER);
        ReflectionTestUtils.setField(user, "id", 3L);
        Indicator indicator = new Indicator("CPI", "Consumer Price Index", "Inflation", "%", "Inflation gauge");
        AlertRule alertRule = new AlertRule(user, indicator, "GREATER_THAN", new BigDecimal("3.5"), true);
        ReflectionTestUtils.setField(alertRule, "id", 10L);

        when(alertRuleRepository.findById(10L)).thenReturn(Optional.of(alertRule));

        alertRuleService.delete(3L, 10L);

        verify(alertRuleRepository).delete(alertRule);
    }

    @Test
    void shouldFailToDeleteMissingAlertRule() {
        when(alertRuleRepository.findById(10L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> alertRuleService.delete(3L, 10L))
            .isInstanceOf(EntityNotFoundException.class)
            .hasMessage("Alert rule not found");
    }

    @Test
    void shouldFailToDeleteAnotherUsersAlertRule() {
        User owner = new User("other@example.com", "hash", "Other", UserRole.ROLE_USER);
        ReflectionTestUtils.setField(owner, "id", 7L);
        Indicator indicator = new Indicator("CPI", "Consumer Price Index", "Inflation", "%", "Inflation gauge");
        AlertRule alertRule = new AlertRule(owner, indicator, "GREATER_THAN", new BigDecimal("3.5"), true);
        ReflectionTestUtils.setField(alertRule, "id", 10L);

        when(alertRuleRepository.findById(10L)).thenReturn(Optional.of(alertRule));

        assertThatThrownBy(() -> alertRuleService.delete(3L, 10L))
            .isInstanceOf(EntityNotFoundException.class)
            .hasMessage("Alert rule not found");
    }
}
