package com.finmonitor.mediator.service;

import java.util.List;
import java.util.Optional;

import com.finmonitor.control.dto.IndicatorResponse;
import com.finmonitor.entity.model.Indicator;
import com.finmonitor.foundation.repository.IndicatorRepository;
import com.finmonitor.mediator.api.IIndicatorService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class IndicatorServiceImpl implements IIndicatorService {

    private final IndicatorRepository indicatorRepository;

    public IndicatorServiceImpl(IndicatorRepository indicatorRepository) {
        this.indicatorRepository = indicatorRepository;
    }

    @Override
    public List<IndicatorResponse> findAll() {
        return indicatorRepository.findAll().stream()
            .map(this::toResponse)
            .toList();
    }

    @Override
    public Optional<IndicatorResponse> findById(Long id) {
        return indicatorRepository.findById(id).map(this::toResponse);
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
