package com.bank.creditCardRequest.Services;

import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.core.publisher.Mono;

@Service
public class CoreBankRatingService {

    private final WebClient webClient;

    public CoreBankRatingService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.baseUrl("http://localhost:9095/cbs").build();
    }

    public Mono<String> coreBankRatingEP(String userid) {

        return webClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/credit_rating")
                        .queryParam("user_id", userid)
                        .build())

                .retrieve()
                .bodyToMono(String.class)
                .onErrorResume(WebClientResponseException.class, ex -> {
                    return Mono.error(new RuntimeException("Failed to get credit rating: " + ex.getMessage(), ex));
                });
    }
}
