package com.finmonitor.mediator.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import com.finmonitor.entity.model.Country;
import com.finmonitor.entity.model.Indicator;
import com.finmonitor.entity.model.IndicatorValue;
import com.finmonitor.entity.model.ReleaseEvent;
import com.finmonitor.foundation.repository.IndicatorRepository;
import com.finmonitor.foundation.repository.IndicatorValueRepository;
import com.finmonitor.foundation.repository.ReleaseEventRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class IndicatorServiceImplTest {

    @Mock
    private IndicatorRepository indicatorRepository;

    @Mock
    private IndicatorValueRepository indicatorValueRepository;

    @Mock
    private ReleaseEventRepository releaseEventRepository;

    @Mock
    private ExpectedWorldBankReleaseService expectedWorldBankReleaseService;

    @InjectMocks
    private IndicatorServiceImpl indicatorService;

    @Test
    void shouldMapIndicatorsToResponseDtos() {
        Indicator indicator = new Indicator(
            "CPI",
            "Consumer Price Index",
            "Inflation",
            "%",
            "Measures the average price change of goods and services."
        );

        when(indicatorRepository.findAllByOrderByCategoryAscNameAsc()).thenReturn(List.of(indicator));

        var result = indicatorService.findAll();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).code()).isEqualTo("CPI");
        assertThat(result.get(0).name()).isEqualTo("Consumer Price Index");
        assertThat(result.get(0).category()).isEqualTo("Inflation");
    }

    @Test
    void shouldReturnIndicatorById() {
        Indicator indicator = new Indicator(
            "PPI",
            "Producer Price Index",
            "Inflation",
            "%",
            "Tracks changes in selling prices."
        );
        ReflectionTestUtils.setField(indicator, "id", 2L);

        when(indicatorRepository.findById(2L)).thenReturn(Optional.of(indicator));

        var result = indicatorService.findById(2L);

        assertThat(result).isPresent();
        assertThat(result.get().id()).isEqualTo(2L);
        assertThat(result.get().code()).isEqualTo("PPI");
        assertThat(result.get().unit()).isEqualTo("%");
    }

    @Test
    void shouldReturnIndicatorDetails() {
        Indicator indicator = new Indicator(
            "CPI",
            "Consumer Price Index",
            "Inflation",
            "%",
            "Measures consumer inflation."
        );
        ReflectionTestUtils.setField(indicator, "id", 1L);
        Country country = new Country("US", "United States", "North America");
        IndicatorValue value = new IndicatorValue(
            indicator,
            country,
            LocalDate.of(2026, 4, 13),
            new BigDecimal("3.4"),
            new BigDecimal("3.3"),
            "HIGH"
        );
        ReleaseEvent event = new ReleaseEvent(
            indicator,
            country,
            LocalDateTime.of(2026, 5, 14, 15, 30),
            "SCHEDULED",
            "BLS"
        );
        ReflectionTestUtils.setField(event, "id", 8L);

        when(indicatorRepository.findById(1L)).thenReturn(Optional.of(indicator));
        when(indicatorValueRepository.findByIndicatorIdOrderByReferenceDateAsc(1L)).thenReturn(List.of(value));
        when(releaseEventRepository.findTop5ByIndicatorIdAndScheduledAtAfterOrderByScheduledAtAsc(any(), any()))
            .thenReturn(List.of(event));
        when(expectedWorldBankReleaseService.findNextForIndicator(indicator)).thenReturn(Optional.of(
            new com.finmonitor.control.dto.ReleaseEventResponse(
                -1L,
                "WB_US_CPI_YOY_M",
                "United States CPI Price YoY (Monthly)",
                "US",
                LocalDateTime.now().plusDays(3),
                "EXPECTED"
            )
        ));

        var result = indicatorService.findDetails(1L);

        assertThat(result).isPresent();
        assertThat(result.get().code()).isEqualTo("CPI");
        assertThat(result.get().history()).hasSize(1);
        assertThat(result.get().history().get(0).countryCode()).isEqualTo("US");
        assertThat(result.get().history().get(0).actualValue()).isEqualByComparingTo("3.4");
        assertThat(result.get().upcomingReleases()).hasSize(2);
        assertThat(result.get().upcomingReleases()).extracting(com.finmonitor.control.dto.ReleaseEventResponse::status)
            .contains("SCHEDULED", "EXPECTED");
    }

    @Test
    void shouldReturnEmptyOptionalWhenIndicatorMissing() {
        when(indicatorRepository.findById(99L)).thenReturn(Optional.empty());

        assertThat(indicatorService.findById(99L)).isEmpty();
        assertThat(indicatorService.findDetails(99L)).isEmpty();
    }
}
