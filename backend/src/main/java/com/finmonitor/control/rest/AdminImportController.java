package com.finmonitor.control.rest;

import java.util.List;

import com.finmonitor.control.dto.ImportResultResponse;
import com.finmonitor.mediator.api.IDataImportService;
import com.finmonitor.mediator.api.IWorldBankImportService;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/admin/imports")
public class AdminImportController {

    private final IDataImportService dataImportService;
    private final IWorldBankImportService worldBankImportService;

    public AdminImportController(IDataImportService dataImportService, IWorldBankImportService worldBankImportService) {
        this.dataImportService = dataImportService;
        this.worldBankImportService = worldBankImportService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ImportResultResponse importFile(@RequestParam("file") MultipartFile file) {
        return dataImportService.importCsv(file);
    }

    @PostMapping("/world-bank")
    public ImportResultResponse importWorldBank(
        @RequestParam(defaultValue = "US,JP,CN,GB") String countries,
        @RequestParam(defaultValue = "2018") int fromYear
    ) {
        return worldBankImportService.importSelectedIndicators(
            List.of(countries.split("\\s*,\\s*")),
            fromYear
        );
    }
}
