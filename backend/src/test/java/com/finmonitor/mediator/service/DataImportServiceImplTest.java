package com.finmonitor.mediator.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.finmonitor.entity.model.Country;
import com.finmonitor.entity.model.Indicator;
import com.finmonitor.entity.model.IndicatorValue;
import com.finmonitor.entity.model.ReleaseEvent;
import com.finmonitor.foundation.repository.CountryRepository;
import com.finmonitor.foundation.repository.IndicatorRepository;
import com.finmonitor.foundation.repository.IndicatorValueRepository;
import com.finmonitor.foundation.repository.ReleaseEventRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

@ExtendWith(MockitoExtension.class)
class DataImportServiceImplTest {

    @Mock
    private IndicatorRepository indicatorRepository;

    @Mock
    private CountryRepository countryRepository;

    @Mock
    private IndicatorValueRepository indicatorValueRepository;

    @Mock
    private ReleaseEventRepository releaseEventRepository;

    private DataImportServiceImpl dataImportService;

    @BeforeEach
    void setUp() {
        dataImportService = new DataImportServiceImpl(
            indicatorRepository,
            countryRepository,
            indicatorValueRepository,
            releaseEventRepository,
            new ObjectMapper().findAndRegisterModules()
        );
    }

    @Test
    void shouldImportCsvAndCreateEntities() {
        String csv = """
            recordType,indicatorCode,indicatorName,category,unit,description,countryCode,countryName,region,referenceDate,actualValue,previousValue,importance,scheduledAt,status,source
            VALUE,CPI,Consumer Price Index,Inflation,%,Inflation benchmark,US,United States,North America,2026-04-01,3.4,3.3,HIGH,,,
            RELEASE,CPI,Consumer Price Index,Inflation,%,Inflation benchmark,US,United States,North America,,,,,2026-05-15T15:30:00,SCHEDULED,BLS
            """;

        MockMultipartFile file = new MockMultipartFile(
            "file",
            "import.csv",
            "text/csv",
            csv.getBytes()
        );

        Indicator indicator = new Indicator("CPI", "Consumer Price Index", "Inflation", "%", "Inflation benchmark");
        Country country = new Country("US", "United States", "North America");

        when(indicatorRepository.findByCode("CPI")).thenReturn(Optional.empty(), Optional.of(indicator));
        when(countryRepository.findByCode("US")).thenReturn(Optional.empty(), Optional.of(country));
        when(indicatorRepository.save(org.mockito.ArgumentMatchers.any(Indicator.class))).thenReturn(indicator);
        when(countryRepository.save(org.mockito.ArgumentMatchers.any(Country.class))).thenReturn(country);
        when(indicatorValueRepository.findByIndicatorIdAndCountryIdAndReferenceDate(
            org.mockito.ArgumentMatchers.isNull(),
            org.mockito.ArgumentMatchers.isNull(),
            org.mockito.ArgumentMatchers.any(LocalDate.class)
        )).thenReturn(Optional.empty());
        when(releaseEventRepository.findByIndicatorIdAndCountryIdAndScheduledAt(
            org.mockito.ArgumentMatchers.isNull(),
            org.mockito.ArgumentMatchers.isNull(),
            org.mockito.ArgumentMatchers.any(LocalDateTime.class)
        )).thenReturn(Optional.empty());

        var result = dataImportService.importCsv(file);

        assertThat(result.status()).isEqualTo("IMPORTED");
        assertThat(result.createdRecords()).isEqualTo(4);
        assertThat(result.updatedRecords()).isEqualTo(0);

        verify(indicatorValueRepository).save(org.mockito.ArgumentMatchers.any(IndicatorValue.class));
        verify(releaseEventRepository).save(org.mockito.ArgumentMatchers.any(ReleaseEvent.class));
    }

    @Test
    void shouldImportJsonAndUpdateExistingEntities() {
        String json = """
            {
              "countries": [
                { "countryCode": "US", "countryName": "United States of America", "region": "North America" }
              ],
              "indicators": [
                { "indicatorCode": "CPI", "indicatorName": "US Consumer Price Index", "category": "Inflation", "unit": "%", "description": "Updated description" }
              ],
              "values": [
                {
                  "indicatorCode": "CPI",
                  "indicatorName": "US Consumer Price Index",
                  "category": "Inflation",
                  "unit": "%",
                  "description": "Updated description",
                  "countryCode": "US",
                  "countryName": "United States of America",
                  "region": "North America",
                  "referenceDate": "2026-04-01",
                  "actualValue": 3.5,
                  "previousValue": 3.4,
                  "importance": "HIGH"
                }
              ],
              "releases": [
                {
                  "indicatorCode": "CPI",
                  "indicatorName": "US Consumer Price Index",
                  "category": "Inflation",
                  "unit": "%",
                  "description": "Updated description",
                  "countryCode": "US",
                  "countryName": "United States of America",
                  "region": "North America",
                  "scheduledAt": "2026-05-15T15:30:00",
                  "status": "ACTUAL",
                  "source": "BLS"
                }
              ]
            }
            """;

        MockMultipartFile file = new MockMultipartFile(
            "file",
            "import.json",
            "application/json",
            json.getBytes()
        );

        Indicator indicator = new Indicator("CPI", "Consumer Price Index", "Inflation", "%", "Original");
        Country country = new Country("US", "United States", "Americas");
        IndicatorValue value = new IndicatorValue(
            indicator,
            country,
            LocalDate.parse("2026-04-01"),
            new BigDecimal("3.4"),
            new BigDecimal("3.3"),
            "MEDIUM"
        );
        ReleaseEvent event = new ReleaseEvent(
            indicator,
            country,
            LocalDateTime.parse("2026-05-15T15:30:00"),
            "SCHEDULED",
            "Old Source"
        );

        when(countryRepository.findByCode("US")).thenReturn(Optional.of(country));
        when(indicatorRepository.findByCode("CPI")).thenReturn(Optional.of(indicator));
        when(indicatorValueRepository.findByIndicatorIdAndCountryIdAndReferenceDate(
            org.mockito.ArgumentMatchers.isNull(),
            org.mockito.ArgumentMatchers.isNull(),
            org.mockito.ArgumentMatchers.eq(LocalDate.parse("2026-04-01"))
        )).thenReturn(Optional.of(value));
        when(releaseEventRepository.findByIndicatorIdAndCountryIdAndScheduledAt(
            org.mockito.ArgumentMatchers.isNull(),
            org.mockito.ArgumentMatchers.isNull(),
            org.mockito.ArgumentMatchers.eq(LocalDateTime.parse("2026-05-15T15:30:00"))
        )).thenReturn(Optional.of(event));

        var result = dataImportService.importCsv(file);

        assertThat(result.createdRecords()).isEqualTo(0);
        assertThat(result.updatedRecords()).isEqualTo(4);
        assertThat(indicator.getName()).isEqualTo("US Consumer Price Index");
        assertThat(country.getName()).isEqualTo("United States of America");
        assertThat(value.getActualValue()).isEqualTo(new BigDecimal("3.5"));
        assertThat(event.getStatus()).isEqualTo("ACTUAL");
    }
}
