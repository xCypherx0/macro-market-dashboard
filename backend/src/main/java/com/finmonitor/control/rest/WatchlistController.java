package com.finmonitor.control.rest;

import java.util.List;

import com.finmonitor.control.dto.WatchlistEntryResponse;
import com.finmonitor.mediator.api.IWatchlistService;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/watchlists")
public class WatchlistController {

    private final IWatchlistService watchlistService;

    public WatchlistController(IWatchlistService watchlistService) {
        this.watchlistService = watchlistService;
    }

    @GetMapping("/users/{userId}")
    public List<WatchlistEntryResponse> getWatchlist(@PathVariable Long userId) {
        return watchlistService.findByUserId(userId);
    }

    @PostMapping("/users/{userId}/items/{indicatorId}")
    public void addIndicator(@PathVariable Long userId, @PathVariable Long indicatorId) {
        watchlistService.addIndicator(userId, indicatorId);
    }

    @DeleteMapping("/users/{userId}/items/{indicatorId}")
    public void removeIndicator(@PathVariable Long userId, @PathVariable Long indicatorId) {
        watchlistService.removeIndicator(userId, indicatorId);
    }
}
