package com.bank.creditCardRequest.Dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class CreditCardRequestDto {
    @JsonProperty("customer_id")
    private String customerId;

    @JsonProperty("applicant_name")
    private String applicantName;

    @JsonProperty("ssn")
    private String ssn;

    @JsonProperty("email")
    private String email;

    @JsonProperty("phone")
    private String phone;

    @JsonProperty("address")
    private String address;

    @JsonProperty("credit_limit_requested")
    private String creditLimitRequested;

    @JsonProperty("annual_income")
    private String annualIncome;

    @JsonProperty("employment_status")
    private String employmentStatus;

    // getters & setters omitted for brevity

    /**
     * Helper to map this DTO into your JPA entity.
     */
    public com.bank.creditCardRequest.Models.CreditCardRequest toEntity() {
        com.bank.creditCardRequest.Models.CreditCardRequest req = new com.bank.creditCardRequest.Models.CreditCardRequest();
        req.setCustomerId(this.customerId);
        req.setName(this.applicantName);
        req.setSocialSecurityNumber(this.ssn);
        req.setEmail(this.email);
        req.setPhone(this.phone);
        req.setAddress(this.address);

        // convert String → Integer
        req.setCreditLimit(Integer.valueOf(this.creditLimitRequested));
        req.setAnnualIncome(Integer.valueOf(this.annualIncome));

        req.setEmploymentStatus(this.employmentStatus);
        return req;
    }
}
