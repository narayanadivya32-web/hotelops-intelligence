package com.hotelops.g3_status_service.controller;


import com.hotelops.g3_status_service.client.FilePortalClient;
import com.hotelops.g3_status_service.dto.CompletenessResponse;
import com.hotelops.g3_status_service.dto.FileStatusDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/status")
public class StatusController {

    @Autowired
    private FilePortalClient filePortalClient;

    @GetMapping("/completeness")
    public List<CompletenessResponse> getCompletenessStatus() {
        List<FileStatusDto> files = filePortalClient.getAllFiles();

        return files.stream()
                .map(file -> new CompletenessResponse(
                        file.getId(),
                        file.getFileName(),
                        file.getTotalRecords(),
                        file.getProcessedRecords()
                ))
                .collect(Collectors.toList());
    }
}