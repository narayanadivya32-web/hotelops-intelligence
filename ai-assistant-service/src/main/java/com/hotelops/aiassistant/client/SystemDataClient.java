package com.hotelops.aiassistant.client;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class SystemDataClient {

    private final RestClient filePortal;
    private final RestClient g3Status;
    private final RestClient diagnostics;

    public SystemDataClient(
            @Value("${hotelops.fileportal.url}") String filePortalUrl,
            @Value("${hotelops.g3status.url}") String g3Url,
            @Value("${hotelops.diagnostics.url}") String diagUrl) {

        this.filePortal = RestClient.builder().baseUrl(filePortalUrl).build();
        this.g3Status = RestClient.builder().baseUrl(g3Url).build();
        this.diagnostics = RestClient.builder().baseUrl(diagUrl).build();
    }

    public String getFiles() {
        try {
            return filePortal.get().uri("/api/files").retrieve().body(String.class);
        } catch (Exception e) {
            return "File portal unreachable: " + e.getMessage();
        }
    }

    public String getCompleteness() {
        try {
            return g3Status.get().uri("/api/status/completeness").retrieve().body(String.class);
        } catch (Exception e) {
            return "G3 status unreachable: " + e.getMessage();
        }
    }

    public String getFailures() {
        try {
            return diagnostics.get().uri("/api/diagnostics/failures").retrieve().body(String.class);
        } catch (Exception e) {
            return "Diagnostic service unreachable: " + e.getMessage();
        }
    }
}