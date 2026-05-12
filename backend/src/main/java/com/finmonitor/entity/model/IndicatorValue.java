package com.finmonitor.entity.model;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Objects;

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
@Table(name = "indicator_values")
public class IndicatorValue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "indicator_id", nullable = false)
    private Indicator indicator;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "country_id", nullable = false)
    private Country country;

    @Column(name = "reference_date", nullable = false)
    private LocalDate referenceDate;

    @Column(name = "actual_value", nullable = false, precision = 19, scale = 4)
    private BigDecimal actualValue;

    @Column(name = "previous_value", precision = 19, scale = 4)
    private BigDecimal previousValue;

    @Column(nullable = false, length = 20)
    private String importance;

    protected IndicatorValue() {
    }

    public IndicatorValue(
        Indicator indicator,
        Country country,
        LocalDate referenceDate,
        BigDecimal actualValue,
        BigDecimal previousValue,
        String importance
    ) {
        this.indicator = indicator;
        this.country = country;
        this.referenceDate = referenceDate;
        this.actualValue = actualValue;
        this.previousValue = previousValue;
        this.importance = importance;
    }

    public Long getId() {
        return id;
    }

    public Indicator getIndicator() {
        return indicator;
    }

    public Country getCountry() {
        return country;
    }

    public LocalDate getReferenceDate() {
        return referenceDate;
    }

    public BigDecimal getActualValue() {
        return actualValue;
    }

    public BigDecimal getPreviousValue() {
        return previousValue;
    }

    public String getImportance() {
        return importance;
    }

    public boolean updateValues(BigDecimal actualValue, BigDecimal previousValue, String importance) {
        boolean changed = false;

        if (!Objects.equals(this.actualValue, actualValue)) {
            this.actualValue = actualValue;
            changed = true;
        }

        if (!Objects.equals(this.previousValue, previousValue)) {
            this.previousValue = previousValue;
            changed = true;
        }

        if (!Objects.equals(this.importance, importance)) {
            this.importance = importance;
            changed = true;
        }

        return changed;
    }
}
