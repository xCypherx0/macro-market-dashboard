package com.finmonitor.mediator.service;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.Reader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.finmonitor.control.dto.ImportResultResponse;
import com.finmonitor.entity.model.Country;
import com.finmonitor.entity.model.Indicator;
import com.finmonitor.entity.model.IndicatorValue;
import com.finmonitor.entity.model.ReleaseEvent;
import com.finmonitor.foundation.repository.CountryRepository;
import com.finmonitor.foundation.repository.IndicatorRepository;
import com.finmonitor.foundation.repository.IndicatorValueRepository;
import com.finmonitor.foundation.repository.ReleaseEventRepository;
import com.finmonitor.mediator.api.IDataImportService;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.HttpStatus;

@Service
@Transactional
public class DataImportServiceImpl implements IDataImportService {

    private static final String STATUS_SUCCESS = "IMPORTED";

    private final IndicatorRepository indicatorRepository;
    private final CountryRepository countryRepository;
    private final IndicatorValueRepository indicatorValueRepository;
    private final ReleaseEventRepository releaseEventRepository;
    private final ObjectMapper objectMapper;

    public DataImportServiceImpl(
        IndicatorRepository indicatorRepository,
        CountryRepository countryRepository,
        IndicatorValueRepository indicatorValueRepository,
        ReleaseEventRepository releaseEventRepository,
        ObjectMapper objectMapper
    ) {
        this.indicatorRepository = indicatorRepository;
        this.countryRepository = countryRepository;
        this.indicatorValueRepository = indicatorValueRepository;
        this.releaseEventRepository = releaseEventRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    public ImportResultResponse importCsv(MultipartFile file) {
        validateFile(file);

        ImportCounters counters;

        try {
            if (isJsonFile(file)) {
                counters = importJson(file);
            } else if (isCsvFile(file)) {
                counters = importCsvFile(file);
            } else {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Unsupported import format. Use .csv or .json"
                );
            }
        } catch (IOException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Failed to read import file", exception);
        }

        return new ImportResultResponse(
            Optional.ofNullable(file.getOriginalFilename()).orElse("upload"),
            counters.createdRecords(),
            counters.updatedRecords(),
            STATUS_SUCCESS
        );
    }

    private ImportCounters importJson(MultipartFile file) throws IOException {
        JsonImportPayload payload = objectMapper.readValue(file.getInputStream(), JsonImportPayload.class);
        ImportCounters counters = new ImportCounters();

        for (CountryImportRecord countryRecord : defaultList(payload.countries())) {
            upsertCountry(countryRecord.countryCode(), countryRecord.countryName(), countryRecord.region(), counters);
        }

        for (IndicatorImportRecord indicatorRecord : defaultList(payload.indicators())) {
            upsertIndicator(
                indicatorRecord.indicatorCode(),
                indicatorRecord.indicatorName(),
                indicatorRecord.category(),
                indicatorRecord.unit(),
                indicatorRecord.description(),
                counters
            );
        }

        for (IndicatorValueImportRecord valueRecord : defaultList(payload.values())) {
            importIndicatorValue(valueRecord, counters);
        }

        for (ReleaseEventImportRecord releaseRecord : defaultList(payload.releases())) {
            importReleaseEvent(releaseRecord, counters);
        }

        return counters;
    }

    private ImportCounters importCsvFile(MultipartFile file) throws IOException {
        ImportCounters counters = new ImportCounters();

        try (
            Reader reader = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8));
            CSVParser parser = CSVFormat.DEFAULT.builder()
                .setHeader()
                .setSkipHeaderRecord(true)
                .setIgnoreEmptyLines(true)
                .setTrim(true)
                .build()
                .parse(reader)
        ) {
            for (CSVRecord row : parser) {
                String recordType = requiredValue(row, "recordType").toUpperCase(Locale.ROOT);

                switch (recordType) {
                    case "COUNTRY" -> upsertCountry(
                        requiredValue(row, "countryCode"),
                        requiredValue(row, "countryName"),
                        optionalValue(row, "region"),
                        counters
                    );
                    case "INDICATOR" -> upsertIndicator(
                        requiredValue(row, "indicatorCode"),
                        requiredValue(row, "indicatorName"),
                        requiredValue(row, "category"),
                        requiredValue(row, "unit"),
                        optionalValue(row, "description"),
                        counters
                    );
                    case "VALUE" -> importIndicatorValue(
                        new IndicatorValueImportRecord(
                            requiredValue(row, "indicatorCode"),
                            requiredValue(row, "indicatorName"),
                            requiredValue(row, "category"),
                            requiredValue(row, "unit"),
                            optionalValue(row, "description"),
                            requiredValue(row, "countryCode"),
                            requiredValue(row, "countryName"),
                            optionalValue(row, "region"),
                            LocalDate.parse(requiredValue(row, "referenceDate")),
                            new BigDecimal(requiredValue(row, "actualValue")),
                            parseNullableBigDecimal(optionalValue(row, "previousValue")),
                            requiredValue(row, "importance")
                        ),
                        counters
                    );
                    case "RELEASE" -> importReleaseEvent(
                        new ReleaseEventImportRecord(
                            requiredValue(row, "indicatorCode"),
                            requiredValue(row, "indicatorName"),
                            requiredValue(row, "category"),
                            requiredValue(row, "unit"),
                            optionalValue(row, "description"),
                            requiredValue(row, "countryCode"),
                            requiredValue(row, "countryName"),
                            optionalValue(row, "region"),
                            LocalDateTime.parse(requiredValue(row, "scheduledAt")),
                            requiredValue(row, "status"),
                            requiredValue(row, "source")
                        ),
                        counters
                    );
                    default -> throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Unsupported recordType in CSV: " + recordType
                    );
                }
            }
        }

        return counters;
    }

    private void importIndicatorValue(IndicatorValueImportRecord record, ImportCounters counters) {
        Indicator indicator = upsertIndicator(
            record.indicatorCode(),
            record.indicatorName(),
            record.category(),
            record.unit(),
            record.description(),
            counters
        );
        Country country = upsertCountry(record.countryCode(), record.countryName(), record.region(), counters);

        Optional<IndicatorValue> existing = indicatorValueRepository.findByIndicatorIdAndCountryIdAndReferenceDate(
            indicator.getId(),
            country.getId(),
            record.referenceDate()
        );

        if (existing.isPresent()) {
            if (existing.get().updateValues(record.actualValue(), record.previousValue(), record.importance())) {
                counters.incrementUpdated();
            }
            return;
        }

        indicatorValueRepository.save(new IndicatorValue(
            indicator,
            country,
            record.referenceDate(),
            record.actualValue(),
            record.previousValue(),
            record.importance()
        ));
        counters.incrementCreated();
    }

    private void importReleaseEvent(ReleaseEventImportRecord record, ImportCounters counters) {
        Indicator indicator = upsertIndicator(
            record.indicatorCode(),
            record.indicatorName(),
            record.category(),
            record.unit(),
            record.description(),
            counters
        );
        Country country = upsertCountry(record.countryCode(), record.countryName(), record.region(), counters);

        Optional<ReleaseEvent> existing = releaseEventRepository.findByIndicatorIdAndCountryIdAndScheduledAt(
            indicator.getId(),
            country.getId(),
            record.scheduledAt()
        );

        if (existing.isPresent()) {
            if (existing.get().updateDetails(record.status(), record.source())) {
                counters.incrementUpdated();
            }
            return;
        }

        releaseEventRepository.save(new ReleaseEvent(
            indicator,
            country,
            record.scheduledAt(),
            record.status(),
            record.source()
        ));
        counters.incrementCreated();
    }

    private Indicator upsertIndicator(
        String code,
        String name,
        String category,
        String unit,
        String description,
        ImportCounters counters
    ) {
        return indicatorRepository.findByCode(code)
            .map(indicator -> {
                if (indicator.updateMetadata(name, category, unit, description)) {
                    counters.incrementUpdated();
                }
                return indicator;
            })
            .orElseGet(() -> {
                counters.incrementCreated();
                return indicatorRepository.save(new Indicator(code, name, category, unit, description));
            });
    }

    private Country upsertCountry(String code, String name, String region, ImportCounters counters) {
        return countryRepository.findByCode(code)
            .map(country -> {
                if (country.updateDetails(name, region)) {
                    counters.incrementUpdated();
                }
                return country;
            })
            .orElseGet(() -> {
                counters.incrementCreated();
                return countryRepository.save(new Country(code, name, region));
            });
    }

    private void validateFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Import file is empty");
        }
    }

    private boolean isCsvFile(MultipartFile file) {
        String fileName = Optional.ofNullable(file.getOriginalFilename()).orElse("").toLowerCase(Locale.ROOT);
        return fileName.endsWith(".csv");
    }

    private boolean isJsonFile(MultipartFile file) {
        String fileName = Optional.ofNullable(file.getOriginalFilename()).orElse("").toLowerCase(Locale.ROOT);
        return fileName.endsWith(".json");
    }

    private String requiredValue(CSVRecord row, String columnName) {
        String value = optionalValue(row, columnName);
        if (value == null || value.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "CSV column '" + columnName + "' is required at row " + row.getRecordNumber()
            );
        }
        return value;
    }

    private String optionalValue(CSVRecord row, String columnName) {
        if (!row.isMapped(columnName)) {
            return null;
        }
        String value = row.get(columnName);
        return value == null || value.isBlank() ? null : value.trim();
    }

    private BigDecimal parseNullableBigDecimal(String value) {
        return value == null ? null : new BigDecimal(value);
    }

    private <T> List<T> defaultList(List<T> items) {
        return items == null ? List.of() : items;
    }

    private record JsonImportPayload(
        List<CountryImportRecord> countries,
        List<IndicatorImportRecord> indicators,
        List<IndicatorValueImportRecord> values,
        List<ReleaseEventImportRecord> releases
    ) {
    }

    private record CountryImportRecord(
        String countryCode,
        String countryName,
        String region
    ) {
    }

    private record IndicatorImportRecord(
        String indicatorCode,
        String indicatorName,
        String category,
        String unit,
        String description
    ) {
    }

    private record IndicatorValueImportRecord(
        String indicatorCode,
        String indicatorName,
        String category,
        String unit,
        String description,
        String countryCode,
        String countryName,
        String region,
        LocalDate referenceDate,
        BigDecimal actualValue,
        BigDecimal previousValue,
        String importance
    ) {
    }

    private record ReleaseEventImportRecord(
        String indicatorCode,
        String indicatorName,
        String category,
        String unit,
        String description,
        String countryCode,
        String countryName,
        String region,
        LocalDateTime scheduledAt,
        String status,
        String source
    ) {
    }

    private static final class ImportCounters {

        private int createdRecords;
        private int updatedRecords;

        int createdRecords() {
            return createdRecords;
        }

        int updatedRecords() {
            return updatedRecords;
        }

        void incrementCreated() {
            createdRecords++;
        }

        void incrementUpdated() {
            updatedRecords++;
        }
    }
}
