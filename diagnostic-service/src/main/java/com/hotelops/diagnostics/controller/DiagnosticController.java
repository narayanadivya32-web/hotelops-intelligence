package com.hotelops.diagnostics.controller;

import com.hotelops.diagnostics.client.FilePortalClient;
import com.hotelops.diagnostics.dto.FileStatusDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/diagnostics")
public class DiagnosticController {

    @Autowired
    private FilePortalClient filePortalClient;

    // Endpoint to view only failed files and their error messages
    @GetMapping("/failures")
    public List<FileStatusDto> getFailures() {
        List<FileStatusDto> allFiles = filePortalClient.getAllFiles();

        // Filter the list to only include files where status is "FAILED"
        return allFiles.stream()
                .filter(file -> "FAILED".equals(file.getStatus()))
                .collect(Collectors.toList());
    }
}