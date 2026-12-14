package com.hotelops.g3_status_service.client;


import com.hotelops.g3_status_service.dto.FileStatusDto;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;

@Component
public class FilePortalClient {

    private final RestClient restClient;

    public FilePortalClient() {
        this.restClient = RestClient.builder()
                .baseUrl("http://localhost:8080")
                .build();
    }

    public List<FileStatusDto> getAllFiles() {
        return restClient.get()
                .uri("/api/files")
                .retrieve()
                .body(new ParameterizedTypeReference<List<FileStatusDto>>() {});
    }
}