package com.finmonitor.control.rest;

import java.util.List;

import com.finmonitor.control.dto.ReleaseEventResponse;
import com.finmonitor.mediator.api.IReleaseCalendarService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/calendar")
public class ReleaseCalendarController {

    private final IReleaseCalendarService releaseCalendarService;

    public ReleaseCalendarController(IReleaseCalendarService releaseCalendarService) {
        this.releaseCalendarService = releaseCalendarService;
    }

    @GetMapping("/upcoming")
    public List<ReleaseEventResponse> getUpcoming(@RequestParam(defaultValue = "14") int days) {
        return releaseCalendarService.findUpcoming(days);
    }
}
