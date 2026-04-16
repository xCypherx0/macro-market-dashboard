package com.finmonitor.foundation.repository;

import java.util.Optional;

import com.finmonitor.entity.model.Country;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CountryRepository extends JpaRepository<Country, Long> {

    Optional<Country> findByCode(String code);
}
