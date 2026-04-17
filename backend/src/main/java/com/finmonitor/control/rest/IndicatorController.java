package com.finmonitor.control.rest;

import java.util.List;

import com.finmonitor.control.dto.IndicatorDetailsResponse;
import com.finmonitor.control.dto.IndicatorResponse;
import com.finmonitor.mediator.api.IIndicatorService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/indicators")
public class IndicatorController {

    private final IIndicatorService indicatorService;

    public IndicatorController(IIndicatorService indicatorService) {
        this.indicatorService = indicatorService;
    }

    @GetMapping
    public List<IndicatorResponse> getIndicators() {
        return indicatorService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<IndicatorResponse> getIndicator(@PathVariable Long id) {
        return indicatorService.findById(id)
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/details")
    public ResponseEntity<IndicatorDetailsResponse> getIndicatorDetails(@PathVariable Long id) {
        return indicatorService.findDetails(id)
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
