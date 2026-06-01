package com.finmonitor.mediator.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

import com.finmonitor.control.dto.ImportResultResponse;
import com.finmonitor.entity.model.Country;
import com.finmonitor.entity.model.Indicator;
import com.finmonitor.entity.model.IndicatorValue;
import com.finmonitor.foundation.external.WorldBankApiClient;
import com.finmonitor.foundation.repository.CountryRepository;
import com.finmonitor.foundation.repository.IndicatorRepository;
import com.finmonitor.foundation.repository.IndicatorValueRepository;
import com.finmonitor.mediator.api.IWorldBankImportService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class WorldBankImportServiceImpl implements IWorldBankImportService {

    private static final String STATUS_SUCCESS = "IMPORTED";
    private static final String SOURCE_WDI = "2";
    private static final String SOURCE_GEM = "15";

    private static final List<SeriesDefinition> SERIES = List.of(
        new SeriesDefinition(
            SOURCE_WDI,
            "FP.CPI.TOTL.ZG",
            "CPI",
            "Consumer Price Inflation",
            "Inflation",
            "%",
            "HIGH",
            Periodicity.ANNUAL
        ),
        new SeriesDefinition(
            SOURCE_WDI,
            "NY.GDP.MKTP.KD.ZG",
            "GDP",
            "GDP Growth",
            "Growth",
            "%",
            "HIGH",
            Periodicity.ANNUAL
        ),
        new SeriesDefinition(
            SOURCE_WDI,
            "SL.UEM.TOTL.ZS",
            "UNEMP",
            "Unemployment Rate",
            "Labor Market",
            "%",
            "HIGH",
            Periodicity.ANNUAL
        ),
        new SeriesDefinition(
            SOURCE_WDI,
            "FR.INR.LEND",
            "RATE",
            "Lending Rate",
            "Monetary Policy",
            "%",
            "MEDIUM",
            Periodicity.ANNUAL
        ),
        new SeriesDefinition(
            SOURCE_WDI,
            "BX.KLT.DINV.WD.GD.ZS",
            "FDI",
            "FDI Net Inflows (% GDP)",
            "Capital Flows",
            "%",
            "MEDIUM",
            Periodicity.ANNUAL
        ),
        new SeriesDefinition(
            SOURCE_WDI,
            "NE.EXP.GNFS.ZS",
            "EXPORTS_GDP",
            "Exports of Goods and Services (% GDP)",
            "External Sector",
            "%",
            "MEDIUM",
            Periodicity.ANNUAL
        ),
        new SeriesDefinition(
            SOURCE_GEM,
            "CPTOTSAXNZGY",
            "CPI_YOY_M",
            "CPI Price YoY (Monthly)",
            "Inflation",
            "%",
            "HIGH",
            Periodicity.MONTHLY
        ),
        new SeriesDefinition(
            SOURCE_GEM,
            "CORESA",
            "CORE_CPI_M",
            "Core CPI (Monthly)",
            "Inflation",
            "Index",
            "MEDIUM",
            Periodicity.MONTHLY
        ),
        new SeriesDefinition(
            SOURCE_GEM,
            "DPANUSSPB",
            "FX_USD_M",
            "Exchange Rate vs USD (Monthly)",
            "FX",
            "LCU per USD",
            "MEDIUM",
            Periodicity.MONTHLY
        ),
        new SeriesDefinition(
            SOURCE_GEM,
            "DXGSRMRCHSAXD",
            "EXPORTS_USD_M",
            "Merchandise Exports (Monthly)",
            "External Sector",
            "USD",
            "MEDIUM",
            Periodicity.MONTHLY
        )
    );

    private final WorldBankApiClient worldBankApiClient;
    private final CountryRepository countryRepository;
    private final IndicatorRepository indicatorRepository;
    private final IndicatorValueRepository indicatorValueRepository;

    public WorldBankImportServiceImpl(
        WorldBankApiClient worldBankApiClient,
        CountryRepository countryRepository,
        IndicatorRepository indicatorRepository,
        IndicatorValueRepository indicatorValueRepository
    ) {
        this.worldBankApiClient = worldBankApiClient;
        this.countryRepository = countryRepository;
        this.indicatorRepository = indicatorRepository;
        this.indicatorValueRepository = indicatorValueRepository;
    }

    @Override
    public ImportResultResponse importSelectedIndicators(List<String> countryCodes, int fromYear) {
        ImportCounters counters = new ImportCounters();

        for (String rawCountryCode : countryCodes) {
            String countryCode = rawCountryCode.trim().toUpperCase(Locale.ROOT);
            if (countryCode.isBlank()) {
                continue;
            }

            WorldBankApiClient.CountryMetadata metadata = worldBankApiClient.fetchCountry(countryCode);
            Country country = upsertCountry(metadata, counters);

            for (SeriesDefinition series : SERIES) {
                Indicator indicator = upsertIndicator(countryCode, metadata.name(), series, counters);

                List<WorldBankApiClient.IndicatorObservation> observations = worldBankApiClient
                    .fetchIndicatorSeries(
                        countryCode,
                        series.sourceId(),
                        series.worldBankIndicatorId(),
                        series.buildFromPeriod(fromYear),
                        series.buildToPeriod()
                    )
                    .stream()
                    .sorted(Comparator.comparing(WorldBankApiClient.IndicatorObservation::referenceDate))
                    .toList();

                BigDecimal previousValue = null;
                for (WorldBankApiClient.IndicatorObservation observation : observations) {
                    previousValue = upsertValue(indicator, country, observation, previousValue, series.importance(), counters);
                }
            }
        }

        return new ImportResultResponse(
            "world-bank-live",
            counters.createdRecords(),
            counters.updatedRecords(),
            STATUS_SUCCESS
        );
    }

    private Country upsertCountry(WorldBankApiClient.CountryMetadata metadata, ImportCounters counters) {
        return countryRepository.findByCode(metadata.iso2Code())
            .map(country -> {
                if (country.updateDetails(metadata.name(), metadata.region())) {
                    counters.incrementUpdated();
                    return countryRepository.save(country);
                }
                return country;
            })
            .orElseGet(() -> {
                counters.incrementCreated();
                return countryRepository.save(new Country(metadata.iso2Code(), metadata.name(), metadata.region()));
            });
    }

    private Indicator upsertIndicator(
        String countryCode,
        String countryName,
        SeriesDefinition series,
        ImportCounters counters
    ) {
        String code = "WB_%s_%s".formatted(countryCode, series.codeSuffix());
        String name = "%s %s".formatted(countryName, series.displayName());
        String description = buildDescription(countryName, series);

        return indicatorRepository.findByCode(code)
            .map(indicator -> {
                if (indicator.updateMetadata(name, series.category(), series.unit(), description)) {
                    counters.incrementUpdated();
                    return indicatorRepository.save(indicator);
                }
                return indicator;
            })
            .orElseGet(() -> {
                counters.incrementCreated();
                return indicatorRepository.save(new Indicator(code, name, series.category(), series.unit(), description));
            });
    }

    private String buildDescription(String countryName, SeriesDefinition series) {
        return "%s %s Источник: %s. Частота обновления: %s. Категория: %s. Единица измерения: %s.".formatted(
            describeSeries(countryName, series),
            describeMarketMeaning(series),
            sourceLabel(series),
            periodicityLabel(series),
            translateCategory(series.category()),
            series.unit()
        );
    }

    private String describeSeries(String countryName, SeriesDefinition series) {
        return switch (series.codeSuffix()) {
            case "CPI" -> "Показатель отражает годовую инфляцию потребительских цен в %s.".formatted(countryName);
            case "GDP" -> "Показатель отражает темпы реального экономического роста %s.".formatted(countryName);
            case "UNEMP" -> "Показатель характеризует уровень безработицы в %s как долю рабочей силы.".formatted(countryName);
            case "RATE" -> "Показатель отражает средний уровень кредитных ставок в %s.".formatted(countryName);
            case "FDI" -> "Показатель показывает чистый приток прямых иностранных инвестиций в %s в процентах к ВВП.".formatted(countryName);
            case "EXPORTS_GDP" -> "Показатель отражает долю экспорта товаров и услуг в ВВП %s.".formatted(countryName);
            case "CPI_YOY_M" -> "Показатель отражает месячную динамику потребительской инфляции в %s в годовом выражении.".formatted(countryName);
            case "CORE_CPI_M" -> "Показатель отражает базовую инфляцию в %s без наиболее волатильных компонентов потребительской корзины.".formatted(countryName);
            case "FX_USD_M" -> "Показатель отражает средний обменный курс национальной валюты %s к доллару США.".formatted(countryName);
            case "EXPORTS_USD_M" -> "Показатель отражает стоимость товарного экспорта %s в месячном выражении.".formatted(countryName);
            default -> "Показатель отражает макроэкономическую динамику по серии %s для %s.".formatted(series.displayName(), countryName);
        };
    }

    private String describeMarketMeaning(SeriesDefinition series) {
        return switch (series.codeSuffix()) {
            case "CPI", "CPI_YOY_M" ->
                "Рост значения обычно указывает на усиление инфляционного давления и может влиять на ожидания по денежно-кредитной политике.";
            case "CORE_CPI_M" ->
                "Серия помогает оценивать более устойчивый инфляционный тренд без краткосрочного шума от отдельных компонентов.";
            case "GDP" ->
                "Показатель полезен для оценки силы делового цикла, устойчивости спроса и общего макроэкономического фона.";
            case "UNEMP" ->
                "Снижение безработицы обычно говорит об укреплении рынка труда, а рост может сигнализировать о замедлении экономики.";
            case "RATE" ->
                "Серия помогает оценивать стоимость кредитования и общий уровень жесткости финансовых условий.";
            case "FDI" ->
                "Показатель полезен для оценки инвестиционной привлекательности экономики и внешнего интереса к внутреннему рынку.";
            case "EXPORTS_GDP", "EXPORTS_USD_M" ->
                "Серия показывает чувствительность экономики к внешнему спросу и динамике мировой торговли.";
            case "FX_USD_M" ->
                "Динамика курса важна для оценки внешней устойчивости, импортируемой инфляции и давления на финансовые рынки.";
            default ->
                "Серия может использоваться для мониторинга макроэкономического фона и поиска важных изменений в динамике показателя.";
        };
    }

    private String sourceLabel(SeriesDefinition series) {
        return switch (series.sourceId()) {
            case SOURCE_WDI -> "World Development Indicators";
            case SOURCE_GEM -> "Global Economic Monitor";
            default -> "World Bank";
        };
    }

    private String periodicityLabel(SeriesDefinition series) {
        return switch (series.periodicity()) {
            case ANNUAL -> "ежегодно";
            case MONTHLY -> "ежемесячно";
        };
    }

    private String translateCategory(String category) {
        return switch (category) {
            case "Inflation" -> "Инфляция";
            case "Growth" -> "Рост";
            case "Labor Market" -> "Рынок труда";
            case "Monetary Policy" -> "Денежно-кредитная политика";
            case "Capital Flows" -> "Потоки капитала";
            case "External Sector" -> "Внешний сектор";
            case "FX" -> "Валютный рынок";
            default -> category;
        };
    }

    private BigDecimal upsertValue(
        Indicator indicator,
        Country country,
        WorldBankApiClient.IndicatorObservation observation,
        BigDecimal previousValue,
        String importance,
        ImportCounters counters
    ) {
        Optional<IndicatorValue> existing = indicatorValueRepository.findByIndicatorIdAndCountryIdAndReferenceDate(
            indicator.getId(),
            country.getId(),
            observation.referenceDate()
        );

        if (existing.isPresent()) {
            IndicatorValue indicatorValue = existing.get();
            if (indicatorValue.updateValues(observation.value(), previousValue, importance)) {
                counters.incrementUpdated();
                indicatorValueRepository.save(indicatorValue);
            }
            return observation.value();
        }

        indicatorValueRepository.save(new IndicatorValue(
            indicator,
            country,
            observation.referenceDate(),
            observation.value(),
            previousValue,
            importance
        ));
        counters.incrementCreated();
        return observation.value();
    }

    private enum Periodicity {
        ANNUAL,
        MONTHLY;

        String buildFromPeriod(int fromYear) {
            return switch (this) {
                case ANNUAL -> String.valueOf(fromYear);
                case MONTHLY -> "%dM01".formatted(fromYear);
            };
        }

        String buildToPeriod() {
            LocalDate now = LocalDate.now();

            return switch (this) {
                case ANNUAL -> String.valueOf(now.getYear());
                case MONTHLY -> "%dM%02d".formatted(now.getYear(), now.getMonthValue());
            };
        }
    }

    private record SeriesDefinition(
        String sourceId,
        String worldBankIndicatorId,
        String codeSuffix,
        String displayName,
        String category,
        String unit,
        String importance,
        Periodicity periodicity
    ) {
        String buildFromPeriod(int fromYear) {
            return periodicity.buildFromPeriod(fromYear);
        }

        String buildToPeriod() {
            return periodicity.buildToPeriod();
        }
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
