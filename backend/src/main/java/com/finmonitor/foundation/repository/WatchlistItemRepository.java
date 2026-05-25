package com.finmonitor.foundation.repository;

import java.util.List;

import com.finmonitor.entity.model.WatchlistItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WatchlistItemRepository extends JpaRepository<WatchlistItem, Long> {

    List<WatchlistItem> findByUserId(Long userId);

    boolean existsByUserIdAndIndicatorId(Long userId, Long indicatorId);

    void deleteByUserIdAndIndicatorId(Long userId, Long indicatorId);
}
