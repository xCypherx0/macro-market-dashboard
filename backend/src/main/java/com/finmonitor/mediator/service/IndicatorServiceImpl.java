package com.finmonitor.mediator.service;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;

import com.finmonitor.control.dto.IndicatorDetailsResponse;
import com.finmonitor.control.dto.IndicatorHistoryPointResponse;
import com.finmonitor.control.dto.IndicatorResponse;
import com.finmonitor.entity.model.Indicator;
import com.finmonitor.foundation.repository.IndicatorRepository;
import com.finmonitor.foundation.repository.IndicatorValueRepository;
import com.finmonitor.foundation.repository.ReleaseEventRepository;
import com.finmonitor.mediator.api.IIndicatorService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class IndicatorServiceImpl implements IIndicatorService {

    private final IndicatorRepository indicatorRepository;
    private final IndicatorValueRepository indicatorValueRepository;
    private final ReleaseEventRepository releaseEventRepository;
    private final ExpectedWorldBankReleaseService expectedWorldBankReleaseService;

    public IndicatorServiceImpl(
        IndicatorRepository indicatorRepository,
        IndicatorValueRepository indicatorValueRepository,
        ReleaseEventRepository releaseEventRepository,
        ExpectedWorldBankReleaseService expectedWorldBankReleaseService
    ) {
        this.indicatorRepository = indicatorRepository;
        this.indicatorValueRepository = indicatorValueRepository;
        this.releaseEventRepository = releaseEventRepository;
        this.expectedWorldBankReleaseService = expectedWorldBankReleaseService;
    }

    @Override
    public List<IndicatorResponse> findAll() {
        return indicatorRepository.findAllByOrderByCategoryAscNameAsc().stream()
            .map(this::toResponse)
            .toList();
    }

    @Override
    public Optional<IndicatorResponse> findById(Long id) {
        return indicatorRepository.findById(id).map(this::toResponse);
    }

    @Override
    public Optional<IndicatorDetailsResponse> findDetails(Long id) {
        return indicatorRepository.findById(id).map(indicator -> new IndicatorDetailsResponse(
            indicator.getId(),
            indicator.getCode(),
            indicator.getName(),
            indicator.getCategory(),
            indicator.getUnit(),
            indicator.getDescription(),
            indicatorValueRepository.findByIndicatorIdOrderByReferenceDateAsc(indicator.getId()).stream()
                .map(value -> new IndicatorHistoryPointResponse(
                    value.getReferenceDate(),
                    value.getCountry().getCode(),
                    value.getCountry().getName(),
                    value.getActualValue(),
                    value.getPreviousValue(),
                    value.getImportance()
                ))
                .toList(),
            Stream.concat(
                    releaseEventRepository.findTop5ByIndicatorIdAndScheduledAtAfterOrderByScheduledAtAsc(
                            indicator.getId(),
                            LocalDateTime.now()
                        ).stream()
                        .map(event -> new com.finmonitor.control.dto.ReleaseEventResponse(
                            event.getId(),
                            event.getIndicator().getCode(),
                            event.getIndicator().getName(),
                            event.getCountry().getCode(),
                            event.getScheduledAt(),
                            event.getStatus()
                        )),
                    expectedWorldBankReleaseService.findNextForIndicator(indicator).stream()
                )
                .sorted(Comparator.comparing(com.finmonitor.control.dto.ReleaseEventResponse::scheduledAt))
                .limit(5)
                .toList()
        ));
    }

    private IndicatorResponse toResponse(Indicator indicator) {
        return new IndicatorResponse(
            indicator.getId(),
            indicator.getCode(),
            indicator.getName(),
            indicator.getCategory(),
            indicator.getUnit()
        );
    }
}
