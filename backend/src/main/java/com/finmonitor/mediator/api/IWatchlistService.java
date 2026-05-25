package com.finmonitor.mediator.api;

import java.util.List;

import com.finmonitor.control.dto.WatchlistEntryResponse;

public interface IWatchlistService {

    List<WatchlistEntryResponse> findByUserId(Long userId);

    void addIndicator(Long userId, Long indicatorId);

    void removeIndicator(Long userId, Long indicatorId);
}
