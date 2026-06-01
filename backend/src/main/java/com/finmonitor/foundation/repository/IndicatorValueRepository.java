package com.finmonitor.foundation.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import com.finmonitor.entity.model.IndicatorValue;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IndicatorValueRepository extends JpaRepository<IndicatorValue, Long> {

    List<IndicatorValue> findByIndicatorIdOrderByReferenceDateAsc(Long indicatorId);

    Optional<IndicatorValue> findTopByIndicatorIdOrderByReferenceDateDesc(Long indicatorId);

    Optional<IndicatorValue> findByIndicatorIdAndCountryIdAndReferenceDate(Long indicatorId, Long countryId, LocalDate referenceDate);

    List<IndicatorValue> findByIndicatorIdAndCountryIdAndReferenceDateBetweenOrderByReferenceDateAsc(
        Long indicatorId,
        Long countryId,
        LocalDate from,
        LocalDate to
    );
}
