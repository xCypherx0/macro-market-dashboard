package com.finmonitor.mediator.service;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;

import com.finmonitor.control.dto.ReleaseEventResponse;
import com.finmonitor.entity.model.ReleaseEvent;
import com.finmonitor.foundation.repository.ReleaseEventRepository;
import com.finmonitor.mediator.api.IReleaseCalendarService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ReleaseCalendarServiceImpl implements IReleaseCalendarService {

    private final ReleaseEventRepository releaseEventRepository;
    private final ExpectedWorldBankReleaseService expectedWorldBankReleaseService;

    public ReleaseCalendarServiceImpl(
        ReleaseEventRepository releaseEventRepository,
        ExpectedWorldBankReleaseService expectedWorldBankReleaseService
    ) {
        this.releaseEventRepository = releaseEventRepository;
        this.expectedWorldBankReleaseService = expectedWorldBankReleaseService;
    }

    @Override
    public List<ReleaseEventResponse> findUpcoming(int days) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime to = now.plusDays(days);

        return Stream.concat(
                releaseEventRepository.findByScheduledAtBetweenOrderByScheduledAtAsc(now, to).stream()
                    .map(this::toResponse),
                expectedWorldBankReleaseService.findUpcoming(days).stream()
            )
            .sorted(Comparator.comparing(ReleaseEventResponse::scheduledAt))
            .toList();
    }

    private ReleaseEventResponse toResponse(ReleaseEvent event) {
        return new ReleaseEventResponse(
            event.getId(),
            event.getIndicator().getCode(),
            event.getIndicator().getName(),
            event.getCountry().getCode(),
            event.getScheduledAt(),
            event.getStatus()
        );
    }
}
