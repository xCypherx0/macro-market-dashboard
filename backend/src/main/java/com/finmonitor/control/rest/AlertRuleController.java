package com.finmonitor.control.rest;

import java.util.List;

import com.finmonitor.control.dto.AlertRuleRequest;
import com.finmonitor.control.dto.AlertRuleResponse;
import com.finmonitor.mediator.api.IAlertRuleService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.ResponseStatus;

@RestController
@RequestMapping("/api/v1/alerts")
public class AlertRuleController {

    private final IAlertRuleService alertRuleService;

    public AlertRuleController(IAlertRuleService alertRuleService) {
        this.alertRuleService = alertRuleService;
    }

    @GetMapping("/users/{userId}")
    public List<AlertRuleResponse> getUserRules(@PathVariable Long userId) {
        return alertRuleService.findByUserId(userId);
    }

    @PostMapping("/users/{userId}")
    public AlertRuleResponse createRule(@PathVariable Long userId, @Valid @RequestBody AlertRuleRequest request) {
        return alertRuleService.create(userId, request);
    }

    @DeleteMapping("/users/{userId}/{alertRuleId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRule(@PathVariable Long userId, @PathVariable Long alertRuleId) {
        alertRuleService.delete(userId, alertRuleId);
    }
}
