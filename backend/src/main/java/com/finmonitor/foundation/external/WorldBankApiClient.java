package com.finmonitor.foundation.external;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface WorldBankApiClient {

    CountryMetadata fetchCountry(String countryCode);

    List<IndicatorObservation> fetchIndicatorSeries(
        String countryCode,
        String sourceId,
        String indicatorCode,
        String fromPeriod,
        String toPeriod
    );

    record CountryMetadata(
        String iso2Code,
        String iso3Code,
        String name,
        String region
    ) {
    }

    record IndicatorObservation(
        String indicatorId,
        String indicatorName,
        LocalDate referenceDate,
        BigDecimal value
    ) {
    }
}
