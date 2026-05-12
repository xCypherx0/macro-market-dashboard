package com.finmonitor.entity.model;

import java.util.Objects;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "indicators")
public class Indicator {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String code;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(nullable = false, length = 100)
    private String category;

    @Column(nullable = false, length = 50)
    private String unit;

    @Column(length = 2000)
    private String description;

    protected Indicator() {
    }

    public Indicator(String code, String name, String category, String unit, String description) {
        this.code = code;
        this.name = name;
        this.category = category;
        this.unit = unit;
        this.description = description;
    }

    public Long getId() {
        return id;
    }

    public String getCode() {
        return code;
    }

    public String getName() {
        return name;
    }

    public String getCategory() {
        return category;
    }

    public String getUnit() {
        return unit;
    }

    public String getDescription() {
        return description;
    }

    public boolean updateMetadata(String name, String category, String unit, String description) {
        boolean changed = false;

        if (!Objects.equals(this.name, name)) {
            this.name = name;
            changed = true;
        }

        if (!Objects.equals(this.category, category)) {
            this.category = category;
            changed = true;
        }

        if (!Objects.equals(this.unit, unit)) {
            this.unit = unit;
            changed = true;
        }

        if (!Objects.equals(this.description, description)) {
            this.description = description;
            changed = true;
        }

        return changed;
    }
}
