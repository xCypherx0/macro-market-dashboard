package com.finmonitor.mediator.service;

import com.finmonitor.control.dto.ImportResultResponse;
import com.finmonitor.mediator.api.IDataImportService;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class DataImportServiceImpl implements IDataImportService {

    @Override
    public ImportResultResponse importCsv(MultipartFile file) {
        return new ImportResultResponse(file.getOriginalFilename(), 0, 0, "PLANNED");
    }
}
