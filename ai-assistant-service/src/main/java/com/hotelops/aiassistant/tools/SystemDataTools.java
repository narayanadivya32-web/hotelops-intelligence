package com.hotelops.aiassistant.tools;

import com.hotelops.aiassistant.client.SystemDataClient;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Component;

@Component
public class SystemDataTools {

    private final SystemDataClient client;

    public SystemDataTools(SystemDataClient client) {
        this.client = client;
    }

    @Tool(description = "Get a list of all uploaded files with their status, totals, and processing stats.")
    public String getUploadedFiles() {
        return client.getFiles();
    }

    @Tool(description = "Get data completeness percentage for each uploaded file.")
    public String getCompletenessStatus() {
        return client.getCompleteness();
    }

    @Tool(description = "Get a list of files that failed processing, including error messages.")
    public String getProcessingFailures() {
        return client.getFailures();
    }
}