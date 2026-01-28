package com.bank.creditCardRequest.Repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bank.creditCardRequest.Models.CreditCardRequest;

@Repository
public interface CreditCardRequestRepository extends JpaRepository<CreditCardRequest, String> {
    CreditCardRequest findByApplicationId(String applicationId);
}

