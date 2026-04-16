package com.finmonitor.control.dto;

public record ImportResultResponse(
    String fileName,
    int createdRecords,
    int updatedRecords,
    String status
) {
}
