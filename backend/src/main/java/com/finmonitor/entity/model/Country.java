package com.finmonitor.entity.model;

import java.util.Objects;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "countries")
public class Country {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 10)
    private String code;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(length = 120)
    private String region;

    protected Country() {
    }

    public Country(String code, String name, String region) {
        this.code = code;
        this.name = name;
        this.region = region;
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

    public String getRegion() {
        return region;
    }

    public boolean updateDetails(String name, String region) {
        boolean changed = false;

        if (!Objects.equals(this.name, name)) {
            this.name = name;
            changed = true;
        }

        if (!Objects.equals(this.region, region)) {
            this.region = region;
            changed = true;
        }

        return changed;
    }
}
