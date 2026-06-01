package com.finmonitor.mediator.service;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.Month;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

import com.finmonitor.control.dto.ReleaseEventResponse;
import com.finmonitor.entity.model.Indicator;
import com.finmonitor.entity.model.IndicatorValue;
import com.finmonitor.foundation.repository.IndicatorRepository;
import com.finmonitor.foundation.repository.IndicatorValueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ExpectedWorldBankReleaseService {

    private static final String EXPECTED_STATUS = "EXPECTED";
    private static final String WORLD_BANK_PREFIX = "WB_";

    private final IndicatorRepository indicatorRepository;
    private final IndicatorValueRepository indicatorValueRepository;

    public ExpectedWorldBankReleaseService(
        IndicatorRepository indicatorRepository,
        IndicatorValueRepository indicatorValueRepository
    ) {
        this.indicatorRepository = indicatorRepository;
        this.indicatorValueRepository = indicatorValueRepository;
    }

    public List<ReleaseEventResponse> findUpcoming(int days) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime to = now.plusDays(days);

        return indicatorRepository.findAllByCodeStartingWithOrderByNameAsc(WORLD_BANK_PREFIX).stream()
            .map(this::buildExpectedRelease)
            .flatMap(Optional::stream)
            .filter(event -> !event.scheduledAt().isBefore(now) && !event.scheduledAt().isAfter(to))
            .sorted(Comparator.comparing(ReleaseEventResponse::scheduledAt))
            .toList();
    }

    public Optional<ReleaseEventResponse> findNextForIndicator(Indicator indicator) {
        if (!indicator.getCode().startsWith(WORLD_BANK_PREFIX)) {
            return Optional.empty();
        }

        return buildExpectedRelease(indicator);
    }

    private Optional<ReleaseEventResponse> buildExpectedRelease(Indicator indicator) {
        return indicatorValueRepository.findTopByIndicatorIdOrderByReferenceDateDesc(indicator.getId())
            .map(latestValue -> new ReleaseEventResponse(
                -indicator.getId(),
                indicator.getCode(),
                indicator.getName(),
                latestValue.getCountry().getCode(),
                nextExpectedDate(indicator, latestValue),
                EXPECTED_STATUS
            ));
    }

    private LocalDateTime nextExpectedDate(Indicator indicator, IndicatorValue latestValue) {
        LocalDateTime now = LocalDateTime.now();

        if (isMonthlyIndicator(indicator)) {
            LocalDateTime candidate = nextMonthlyExpectedDate(indicator, latestValue);
            while (!candidate.isAfter(now)) {
                candidate = candidate.plusMonths(1);
            }
            return candidate;
        }

        LocalDateTime candidate = nextAnnualExpectedDate(indicator, latestValue);

        while (!candidate.isAfter(now)) {
            candidate = candidate.plusYears(1);
        }

        return candidate;
    }

    private LocalDateTime nextMonthlyExpectedDate(Indicator indicator, IndicatorValue latestValue) {
        YearMonth nextMonth = YearMonth.from(latestValue.getReferenceDate()).plusMonths(1);
        MonthlyScheduleProfile profile = resolveMonthlyProfile(indicator);
        int dayOfMonth = Math.min(profile.dayOfMonth(), nextMonth.lengthOfMonth());

        return nextMonth.atDay(dayOfMonth).atTime(profile.hour(), 0);
    }

    private LocalDateTime nextAnnualExpectedDate(Indicator indicator, IndicatorValue latestValue) {
        int nextYear = latestValue.getReferenceDate().getYear() + 1;
        AnnualScheduleProfile profile = resolveAnnualProfile(indicator);
        int dayOfMonth = Math.min(profile.dayOfMonth(), YearMonth.of(nextYear, profile.month()).lengthOfMonth());

        return LocalDateTime.of(nextYear, profile.month(), dayOfMonth, profile.hour(), 0);
    }

    private MonthlyScheduleProfile resolveMonthlyProfile(Indicator indicator) {
        String code = indicator.getCode();

        if (code.contains("CPI_YOY_M")) {
            return new MonthlyScheduleProfile(12, 10);
        }

        if (code.contains("CORE_CPI_M")) {
            return new MonthlyScheduleProfile(13, 10);
        }

        if (code.contains("FX_USD_M")) {
            return new MonthlyScheduleProfile(5, 11);
        }

        if (code.contains("EXPORTS_USD_M")) {
            return new MonthlyScheduleProfile(18, 10);
        }

        return new MonthlyScheduleProfile(15, 10);
    }

    private AnnualScheduleProfile resolveAnnualProfile(Indicator indicator) {
        String code = indicator.getCode();

        if (code.contains("_CPI")) {
            return new AnnualScheduleProfile(Month.MARCH.getValue(), 31, 10);
        }

        if (code.contains("_GDP")) {
            return new AnnualScheduleProfile(Month.APRIL.getValue(), 15, 10);
        }

        if (code.contains("_UNEMP")) {
            return new AnnualScheduleProfile(Month.MARCH.getValue(), 20, 10);
        }

        if (code.contains("_RATE")) {
            return new AnnualScheduleProfile(Month.FEBRUARY.getValue(), 28, 10);
        }

        if (code.contains("_FDI")) {
            return new AnnualScheduleProfile(Month.APRIL.getValue(), 30, 10);
        }

        if (code.contains("EXPORTS_GDP")) {
            return new AnnualScheduleProfile(Month.MARCH.getValue(), 25, 10);
        }

        return new AnnualScheduleProfile(Month.MARCH.getValue(), 31, 10);
    }

    private boolean isMonthlyIndicator(Indicator indicator) {
        return indicator.getCode().endsWith("_M");
    }

    private record MonthlyScheduleProfile(int dayOfMonth, int hour) {
    }

    private record AnnualScheduleProfile(int month, int dayOfMonth, int hour) {
    }
}
