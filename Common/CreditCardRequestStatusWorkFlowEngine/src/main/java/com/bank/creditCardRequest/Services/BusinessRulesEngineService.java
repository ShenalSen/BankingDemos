package com.bank.creditCardRequest.Services;

import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.core.publisher.Mono;

import java.util.HashMap;
import java.util.Map;

@Service
public class BusinessRulesEngineService {

    private final WebClient webClient;

    public BusinessRulesEngineService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.baseUrl("http://localhost:9094/bre/validate").build();
    }

    public Mono<String> businessRulesEngineServiceEP(String userid) {
        Map<String, Object> body = new HashMap<>();
        body.put("user_id", userid);

        return webClient.post()
                .uri("/credit_limit_no_rating")
                .contentType(org.springframework.http.MediaType.APPLICATION_JSON)
                .bodyValue(body)
                .retrieve()
                .bodyToMono(String.class)
                .onErrorResume(WebClientResponseException.class, ex -> {
                    return Mono.error(new RuntimeException(
                            "Failed to update: " + ex.getStatusCode() + " " + ex.getResponseBodyAsString(), ex));
                })
                .onErrorResume(Exception.class, ex -> {
                    return Mono.error(new RuntimeException(
                            "An unexpected error occurred while getting CIB score: " + ex.getMessage(), ex));
                });
    }
}
