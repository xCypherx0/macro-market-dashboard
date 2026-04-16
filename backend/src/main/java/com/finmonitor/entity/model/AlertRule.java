package com.finmonitor.entity.model;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "alert_rules")
public class AlertRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "indicator_id", nullable = false)
    private Indicator indicator;

    @Column(name = "condition_type", nullable = false, length = 40)
    private String conditionType;

    @Column(name = "threshold_value", nullable = false, precision = 19, scale = 4)
    private BigDecimal thresholdValue;

    @Column(nullable = false)
    private boolean enabled;

    protected AlertRule() {
    }

    public AlertRule(User user, Indicator indicator, String conditionType, BigDecimal thresholdValue, boolean enabled) {
        this.user = user;
        this.indicator = indicator;
        this.conditionType = conditionType;
        this.thresholdValue = thresholdValue;
        this.enabled = enabled;
    }

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public Indicator getIndicator() {
        return indicator;
    }

    public String getConditionType() {
        return conditionType;
    }

    public BigDecimal getThresholdValue() {
        return thresholdValue;
    }

    public boolean isEnabled() {
        return enabled;
    }
}
