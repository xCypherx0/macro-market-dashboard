package com.finmonitor.mediator.service;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.atLeastOnce;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import com.finmonitor.entity.model.Country;
import com.finmonitor.entity.model.Indicator;
import com.finmonitor.entity.model.IndicatorValue;
import com.finmonitor.foundation.external.WorldBankApiClient;
import com.finmonitor.foundation.repository.CountryRepository;
import com.finmonitor.foundation.repository.IndicatorRepository;
import com.finmonitor.foundation.repository.IndicatorValueRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.assertj.core.api.Assertions;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class WorldBankImportServiceImplTest {

    @Mock
    private WorldBankApiClient worldBankApiClient;

    @Mock
    private CountryRepository countryRepository;

    @Mock
    private IndicatorRepository indicatorRepository;

    @Mock
    private IndicatorValueRepository indicatorValueRepository;

    @InjectMocks
    private WorldBankImportServiceImpl worldBankImportService;

    @Test
    void shouldImportAnnualAndMonthlyWorldBankSeriesIntoRepositories() {
        when(worldBankApiClient.fetchCountry("US")).thenReturn(
            new WorldBankApiClient.CountryMetadata("US", "USA", "United States", "North America")
        );
        when(countryRepository.findByCode("US")).thenReturn(Optional.empty());
        when(countryRepository.save(any(Country.class))).thenAnswer(invocation -> invocation.getArgument(0));

        when(indicatorRepository.findByCode(any())).thenReturn(Optional.empty());
        when(indicatorRepository.save(any(Indicator.class))).thenAnswer(invocation -> invocation.getArgument(0));

        when(worldBankApiClient.fetchIndicatorSeries(any(), any(), any(), any(), any())).thenReturn(List.of());

        when(worldBankApiClient.fetchIndicatorSeries(eq("US"), eq("2"), eq("FP.CPI.TOTL.ZG"), any(), any())).thenReturn(List.of(
            new WorldBankApiClient.IndicatorObservation(
                "FP.CPI.TOTL.ZG",
                "Consumer Price Inflation",
                LocalDate.of(2022, 1, 1),
                new BigDecimal("4.10")
            ),
            new WorldBankApiClient.IndicatorObservation(
                "FP.CPI.TOTL.ZG",
                "Consumer Price Inflation",
                LocalDate.of(2023, 1, 1),
                new BigDecimal("3.00")
            )
        ));
        when(worldBankApiClient.fetchIndicatorSeries(eq("US"), eq("15"), eq("CPTOTSAXNZGY"), any(), any())).thenReturn(List.of(
            new WorldBankApiClient.IndicatorObservation(
                "CPTOTSAXNZGY",
                "CPI Price YoY (Monthly)",
                LocalDate.of(2024, 1, 1),
                new BigDecimal("3.40")
            ),
            new WorldBankApiClient.IndicatorObservation(
                "CPTOTSAXNZGY",
                "CPI Price YoY (Monthly)",
                LocalDate.of(2024, 2, 1),
                new BigDecimal("3.60")
            )
        ));

        when(indicatorValueRepository.findByIndicatorIdAndCountryIdAndReferenceDate(any(), any(), any(LocalDate.class)))
            .thenReturn(Optional.empty());

        worldBankImportService.importSelectedIndicators(List.of("US"), 2022);

        verify(countryRepository).save(any(Country.class));
        verify(indicatorRepository, times(10)).save(any(Indicator.class));
        verify(indicatorValueRepository, times(4)).save(any(IndicatorValue.class));
        verify(indicatorRepository, atLeastOnce()).save(any(Indicator.class));

        ArgumentCaptor<IndicatorValue> valueCaptor = ArgumentCaptor.forClass(IndicatorValue.class);
        verify(indicatorValueRepository, times(4)).save(valueCaptor.capture());
        List<IndicatorValue> savedValues = valueCaptor.getAllValues();

        boolean hasMonthlyPoint = savedValues.stream()
            .anyMatch(value ->
                value.getReferenceDate().equals(LocalDate.of(2024, 2, 1))
                    && value.getActualValue().compareTo(new BigDecimal("3.60")) == 0
            );

        Assertions.assertThat(hasMonthlyPoint).isTrue();

        ArgumentCaptor<Indicator> indicatorCaptor = ArgumentCaptor.forClass(Indicator.class);
        verify(indicatorRepository, times(10)).save(indicatorCaptor.capture());
        List<Indicator> savedIndicators = indicatorCaptor.getAllValues();

        Indicator cpiIndicator = savedIndicators.stream()
            .filter(indicator -> "WB_US_CPI".equals(indicator.getCode()))
            .findFirst()
            .orElseThrow();

        Assertions.assertThat(cpiIndicator.getDescription())
            .contains("Показатель отражает годовую инфляцию потребительских цен")
            .contains("Источник: World Development Indicators")
            .contains("Категория: Инфляция");
    }
}
