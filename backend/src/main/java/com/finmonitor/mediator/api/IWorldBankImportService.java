package com.finmonitor.mediator.api;

import java.util.List;

import com.finmonitor.control.dto.ImportResultResponse;

public interface IWorldBankImportService {

    ImportResultResponse importSelectedIndicators(List<String> countryCodes, int fromYear);
}
