package com.finmonitor.foundation.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import com.finmonitor.entity.model.ReleaseEvent;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReleaseEventRepository extends JpaRepository<ReleaseEvent, Long> {

    List<ReleaseEvent> findByScheduledAtBetweenOrderByScheduledAtAsc(LocalDateTime from, LocalDateTime to);

    List<ReleaseEvent> findTop5ByIndicatorIdAndScheduledAtAfterOrderByScheduledAtAsc(Long indicatorId, LocalDateTime from);

    Optional<ReleaseEvent> findByIndicatorIdAndCountryIdAndScheduledAt(Long indicatorId, Long countryId, LocalDateTime scheduledAt);
}
