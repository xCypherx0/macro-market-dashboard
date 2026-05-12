package com.finmonitor.entity.model;

import java.time.LocalDateTime;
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
@Table(name = "release_events")
public class ReleaseEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "indicator_id", nullable = false)
    private Indicator indicator;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "country_id", nullable = false)
    private Country country;

    @Column(name = "scheduled_at", nullable = false)
    private LocalDateTime scheduledAt;

    @Column(nullable = false, length = 30)
    private String status;

    @Column(nullable = false, length = 255)
    private String source;

    protected ReleaseEvent() {
    }

    public ReleaseEvent(Indicator indicator, Country country, LocalDateTime scheduledAt, String status, String source) {
        this.indicator = indicator;
        this.country = country;
        this.scheduledAt = scheduledAt;
        this.status = status;
        this.source = source;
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

    public LocalDateTime getScheduledAt() {
        return scheduledAt;
    }

    public String getStatus() {
        return status;
    }

    public String getSource() {
        return source;
    }

    public boolean updateDetails(String status, String source) {
        boolean changed = false;

        if (!Objects.equals(this.status, status)) {
            this.status = status;
            changed = true;
        }

        if (!Objects.equals(this.source, source)) {
            this.source = source;
            changed = true;
        }

        return changed;
    }
}
