package com.fitness.apiGateway.user;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.client.loadbalancer.LoadBalanced;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
public class WebClientConfig {

    @Value("${USER_SERVICE_URL:http://USER-SERVICE}")
    private String userServiceUrl;

    @Bean
    @LoadBalanced
    public WebClient.Builder loadBalancedWebClientBuilder() {
        return WebClient.builder();
    }

    @Bean
    public WebClient userServiceWebClient(WebClient.Builder loadBalancedWebClientBuilder) {
        if (userServiceUrl.startsWith("https://") || userServiceUrl.startsWith("http://localhost")) {
            return WebClient.builder().baseUrl(userServiceUrl).build();
        }
        return loadBalancedWebClientBuilder
                .baseUrl(userServiceUrl)
                .build();
    }
}
