package com.finmonitor.mediator.api;

import java.util.List;
import java.util.Optional;

import com.finmonitor.control.dto.IndicatorDetailsResponse;
import com.finmonitor.control.dto.IndicatorResponse;

public interface IIndicatorService {

    List<IndicatorResponse> findAll();

    Optional<IndicatorResponse> findById(Long id);

    Optional<IndicatorDetailsResponse> findDetails(Long id);
}
