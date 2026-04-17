package com.finmonitor.mediator.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import java.util.List;

import com.finmonitor.entity.model.Indicator;
import com.finmonitor.foundation.repository.IndicatorRepository;
import com.finmonitor.foundation.repository.IndicatorValueRepository;
import com.finmonitor.foundation.repository.ReleaseEventRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class IndicatorServiceImplTest {

    @Mock
    private IndicatorRepository indicatorRepository;

    @Mock
    private IndicatorValueRepository indicatorValueRepository;

    @Mock
    private ReleaseEventRepository releaseEventRepository;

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
}
