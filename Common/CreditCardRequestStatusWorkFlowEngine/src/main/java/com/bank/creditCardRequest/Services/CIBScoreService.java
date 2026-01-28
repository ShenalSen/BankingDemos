package com.bank.creditCardRequest.Services;

import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.core.publisher.Mono;

import java.util.HashMap;
import java.util.Map;

@Service
public class CIBScoreService {

    private final WebClient webClient;

    public CIBScoreService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.baseUrl("http://localhost:9091/cib").build();
    }

    public Mono<String> cibRequestEP(String ssn) {
        Map<String, Object> body = new HashMap<>();
        body.put("social_security_number", ssn);
        body.put("request_purpose", "Credit Card Application");

        return webClient.post()
                .uri("/creditscore")
                .contentType(org.springframework.http.MediaType.APPLICATION_JSON)
                .bodyValue(body)
                .retrieve()
                .bodyToMono(String.class)
                .onErrorResume(WebClientResponseException.class, ex -> {
                    return Mono.error(new RuntimeException(
                            "Failed to get CIB score: " + ex.getStatusCode() + " " + ex.getResponseBodyAsString(), ex));
                })
                .onErrorResume(Exception.class, ex -> {
                    return Mono.error(new RuntimeException(
                            "An unexpected error occurred while getting CIB score: " + ex.getMessage(), ex));
                });
    }
}
