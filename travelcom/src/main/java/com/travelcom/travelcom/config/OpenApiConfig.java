package com.travelcom.travelcom.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI hotelOpsOpenAPI() {
        return new OpenAPI().info(new Info()
                .title("HotelOps Intelligence - File Portal API")
                .description("CSV Upload, Validation, and Rate Processing")
                .version("1.0.0"));
    }
}