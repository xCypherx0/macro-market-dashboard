package com.finmonitor.mediator.service;

import java.util.List;

import com.finmonitor.control.dto.WatchlistEntryResponse;
import com.finmonitor.entity.model.Indicator;
import com.finmonitor.entity.model.User;
import com.finmonitor.entity.model.WatchlistItem;
import com.finmonitor.foundation.repository.IndicatorRepository;
import com.finmonitor.foundation.repository.UserRepository;
import com.finmonitor.foundation.repository.WatchlistItemRepository;
import com.finmonitor.mediator.api.IWatchlistService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class WatchlistServiceImpl implements IWatchlistService {

    private final WatchlistItemRepository watchlistItemRepository;
    private final UserRepository userRepository;
    private final IndicatorRepository indicatorRepository;

    public WatchlistServiceImpl(
        WatchlistItemRepository watchlistItemRepository,
        UserRepository userRepository,
        IndicatorRepository indicatorRepository
    ) {
        this.watchlistItemRepository = watchlistItemRepository;
        this.userRepository = userRepository;
        this.indicatorRepository = indicatorRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<WatchlistEntryResponse> findByUserId(Long userId) {
        return watchlistItemRepository.findByUserId(userId).stream()
            .map(item -> new WatchlistEntryResponse(
                item.getId(),
                item.getIndicator().getId(),
                item.getIndicator().getCode(),
                item.getIndicator().getName()
            ))
            .toList();
    }

    @Override
    public void addIndicator(Long userId, Long indicatorId) {
        if (watchlistItemRepository.existsByUserIdAndIndicatorId(userId, indicatorId)) {
            return;
        }

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new EntityNotFoundException("User not found"));
        Indicator indicator = indicatorRepository.findById(indicatorId)
            .orElseThrow(() -> new EntityNotFoundException("Indicator not found"));

        watchlistItemRepository.save(new WatchlistItem(user, indicator));
    }

    @Override
    public void removeIndicator(Long userId, Long indicatorId) {
        if (!watchlistItemRepository.existsByUserIdAndIndicatorId(userId, indicatorId)) {
            return;
        }

        watchlistItemRepository.deleteByUserIdAndIndicatorId(userId, indicatorId);
    }
}
