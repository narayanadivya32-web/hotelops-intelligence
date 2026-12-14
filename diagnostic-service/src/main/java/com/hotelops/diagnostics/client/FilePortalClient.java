package com.hotelops.diagnostics.client;

import com.hotelops.diagnostics.dto.FileStatusDto;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.List;

@Component
public class FilePortalClient {

    private final RestClient restClient;

    public FilePortalClient() {
        // 1. Create a standard Java HttpClient with a timeout
        HttpClient jdkHttpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();

        // 2. Wrap it in Spring's request factory
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(jdkHttpClient);
        requestFactory.setReadTimeout(Duration.ofSeconds(10));

        // 3. Build the RestClient
        this.restClient = RestClient.builder()
                .baseUrl("http://localhost:8080")
                .requestFactory(requestFactory)
                .build();
    }

    public List<FileStatusDto> getAllFiles() {
        return restClient.get()
                .uri("/api/files")
                .retrieve()
                .body(new ParameterizedTypeReference<List<FileStatusDto>>() {});
    }
}