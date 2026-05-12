package com.finmonitor.mediator.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.List;

import com.finmonitor.entity.model.Country;
import com.finmonitor.entity.model.Indicator;
import com.finmonitor.entity.model.ReleaseEvent;
import com.finmonitor.foundation.repository.ReleaseEventRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class ReleaseCalendarServiceImplTest {

    @Mock
    private ReleaseEventRepository releaseEventRepository;

    @InjectMocks
    private ReleaseCalendarServiceImpl releaseCalendarService;

    @Test
    void shouldReturnUpcomingReleaseEvents() {
        Indicator indicator = new Indicator("CPI", "Consumer Price Index", "Inflation", "%", "Inflation gauge");
        ReflectionTestUtils.setField(indicator, "id", 1L);
        Country country = new Country("US", "United States", "North America");
        ReflectionTestUtils.setField(country, "id", 2L);
        ReleaseEvent event = new ReleaseEvent(
            indicator,
            country,
            LocalDateTime.of(2026, 5, 14, 15, 30),
            "SCHEDULED",
            "BLS"
        );
        ReflectionTestUtils.setField(event, "id", 9L);

        when(releaseEventRepository.findByScheduledAtBetweenOrderByScheduledAtAsc(any(), any()))
            .thenReturn(List.of(event));

        var result = releaseCalendarService.findUpcoming(14);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).id()).isEqualTo(9L);
        assertThat(result.get(0).indicatorCode()).isEqualTo("CPI");
        assertThat(result.get(0).indicatorName()).isEqualTo("Consumer Price Index");
        assertThat(result.get(0).countryCode()).isEqualTo("US");
        assertThat(result.get(0).status()).isEqualTo("SCHEDULED");
    }
}
