package com.finmonitor.foundation.repository;

import java.util.List;
import java.util.Optional;

import com.finmonitor.entity.model.Indicator;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IndicatorRepository extends JpaRepository<Indicator, Long> {

    List<Indicator> findAllByOrderByCategoryAscNameAsc();

    List<Indicator> findAllByCodeStartingWithOrderByNameAsc(String prefix);

    Optional<Indicator> findByCode(String code);
}
