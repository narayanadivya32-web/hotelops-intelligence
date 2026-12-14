package com.hotelops.g3_status_service.dto;

public class CompletenessResponse {
    private Long fileId;
    private String fileName;
    private int totalRecords;
    private int processedRecords;
    private double completenessPercentage;

    public CompletenessResponse(Long fileId, String fileName, int totalRecords, int processedRecords) {
        this.fileId = fileId;
        this.fileName = fileName;
        this.totalRecords = totalRecords;
        this.processedRecords = processedRecords;
        if (totalRecords > 0) {
            this.completenessPercentage = ((double) processedRecords / totalRecords) * 100;
        } else {
            this.completenessPercentage = 0.0;
        }
    }

    // Getters
    public Long getFileId() { return fileId; }
    public String getFileName() { return fileName; }
    public int getTotalRecords() { return totalRecords; }
    public int getProcessedRecords() { return processedRecords; }
    public double getCompletenessPercentage() { return completenessPercentage; }
}