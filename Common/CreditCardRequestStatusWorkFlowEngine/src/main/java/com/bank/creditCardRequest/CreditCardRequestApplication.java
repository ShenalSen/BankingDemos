package com.bank.creditCardRequest;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = "com.bank.creditCardRequest")
@EnableJpaRepositories("com.bank.creditCardRequest.Repositories")
@EntityScan(basePackages = "com.bank.creditCardRequest.Models")
public class CreditCardRequestApplication {

    public static void main(String[] args) {
        SpringApplication.run(CreditCardRequestApplication.class, args);
    }

}
