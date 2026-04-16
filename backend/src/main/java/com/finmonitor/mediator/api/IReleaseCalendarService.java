package com.finmonitor.mediator.api;

import java.util.List;

import com.finmonitor.control.dto.ReleaseEventResponse;

public interface IReleaseCalendarService {

    List<ReleaseEventResponse> findUpcoming(int days);
}
