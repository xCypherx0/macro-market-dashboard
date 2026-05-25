package com.finmonitor.mediator.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import com.finmonitor.entity.model.Indicator;
import com.finmonitor.entity.model.User;
import com.finmonitor.entity.model.UserRole;
import com.finmonitor.entity.model.WatchlistItem;
import com.finmonitor.foundation.repository.IndicatorRepository;
import com.finmonitor.foundation.repository.UserRepository;
import com.finmonitor.foundation.repository.WatchlistItemRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class WatchlistServiceImplTest {

    @Mock
    private WatchlistItemRepository watchlistItemRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private IndicatorRepository indicatorRepository;

    @InjectMocks
    private WatchlistServiceImpl watchlistService;

    @Test
    void shouldMapWatchlistEntries() {
        User user = new User("analyst@example.com", "hash", "Analyst", UserRole.ROLE_USER);
        Indicator indicator = new Indicator("CPI", "Consumer Price Index", "Inflation", "%", "Inflation gauge");
        ReflectionTestUtils.setField(indicator, "id", 5L);
        WatchlistItem item = new WatchlistItem(user, indicator);
        ReflectionTestUtils.setField(item, "id", 11L);

        when(watchlistItemRepository.findByUserId(3L)).thenReturn(List.of(item));

        var result = watchlistService.findByUserId(3L);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).id()).isEqualTo(11L);
        assertThat(result.get(0).indicatorId()).isEqualTo(5L);
        assertThat(result.get(0).indicatorCode()).isEqualTo("CPI");
        assertThat(result.get(0).indicatorName()).isEqualTo("Consumer Price Index");
    }

    @Test
    void shouldSkipDuplicateIndicator() {
        when(watchlistItemRepository.existsByUserIdAndIndicatorId(1L, 9L)).thenReturn(true);

        watchlistService.addIndicator(1L, 9L);

        verify(userRepository, never()).findById(any());
        verify(indicatorRepository, never()).findById(any());
        verify(watchlistItemRepository, never()).save(any());
    }

    @Test
    void shouldAddIndicatorForUser() {
        User user = new User("analyst@example.com", "hash", "Analyst", UserRole.ROLE_USER);
        Indicator indicator = new Indicator("PMI", "Manufacturing PMI", "Business Activity", "points", "PMI");

        when(watchlistItemRepository.existsByUserIdAndIndicatorId(1L, 2L)).thenReturn(false);
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(indicatorRepository.findById(2L)).thenReturn(Optional.of(indicator));

        watchlistService.addIndicator(1L, 2L);

        verify(watchlistItemRepository).save(any(WatchlistItem.class));
    }

    @Test
    void shouldFailWhenUserDoesNotExist() {
        when(watchlistItemRepository.existsByUserIdAndIndicatorId(1L, 2L)).thenReturn(false);
        when(userRepository.findById(1L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> watchlistService.addIndicator(1L, 2L))
            .isInstanceOf(EntityNotFoundException.class)
            .hasMessage("User not found");
    }

    @Test
    void shouldFailWhenIndicatorDoesNotExist() {
        User user = new User("analyst@example.com", "hash", "Analyst", UserRole.ROLE_USER);

        when(watchlistItemRepository.existsByUserIdAndIndicatorId(1L, 2L)).thenReturn(false);
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(indicatorRepository.findById(2L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> watchlistService.addIndicator(1L, 2L))
            .isInstanceOf(EntityNotFoundException.class)
            .hasMessage("Indicator not found");
    }

    @Test
    void shouldRemoveExistingIndicator() {
        when(watchlistItemRepository.existsByUserIdAndIndicatorId(1L, 2L)).thenReturn(true);

        watchlistService.removeIndicator(1L, 2L);

        verify(watchlistItemRepository).deleteByUserIdAndIndicatorId(1L, 2L);
    }

    @Test
    void shouldSkipRemoveWhenIndicatorMissing() {
        when(watchlistItemRepository.existsByUserIdAndIndicatorId(1L, 2L)).thenReturn(false);

        watchlistService.removeIndicator(1L, 2L);

        verify(watchlistItemRepository, times(0)).deleteByUserIdAndIndicatorId(any(), any());
    }
}
