package com.finmonitor.mediator.api;

import com.finmonitor.control.dto.ImportResultResponse;
import org.springframework.web.multipart.MultipartFile;

public interface IDataImportService {

    ImportResultResponse importCsv(MultipartFile file);
}
