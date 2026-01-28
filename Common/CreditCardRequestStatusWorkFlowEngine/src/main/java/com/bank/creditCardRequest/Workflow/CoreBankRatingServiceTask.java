package com.bank.creditCardRequest.Workflow;

import com.bank.creditCardRequest.Models.CreditCardRequest;
import com.bank.creditCardRequest.Repositories.CreditCardRequestRepository;
import com.bank.creditCardRequest.Services.CoreBankRatingService;
import com.bank.creditCardRequest.Services.WorkflowStatusService;
import com.bank.creditCardRequest.Configs.SpringContext;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.activiti.engine.delegate.DelegateExecution;
import org.activiti.engine.delegate.JavaDelegate;

public class CoreBankRatingServiceTask implements JavaDelegate {

    private final CreditCardRequestRepository repository;
    private final WorkflowStatusService workflowStatusService;
    private final CoreBankRatingService service;

    /**
     * Activiti will instantiate via the no-arg constructor,
     * then we grab the Spring beans from our static holder.
     */
    public CoreBankRatingServiceTask() {
        this.repository = SpringContext.getBean(CreditCardRequestRepository.class);
        this.workflowStatusService = SpringContext.getBean(WorkflowStatusService.class);
        this.service = SpringContext.getBean(CoreBankRatingService.class);
    }

    @Override
    public void execute(DelegateExecution execution) {
        System.out.println("CoreBankRatingServiceTask execute");
        String applicationId = (String) execution.getVariable("applicationId");

        CreditCardRequest req = repository.findByApplicationId(applicationId);

        ObjectMapper mapper = new ObjectMapper();
        try {
            String coreBankResponse = service.coreBankRatingEP(req.getCustomerId()).block();
            System.out.println(">>> CoreBank Response: " + coreBankResponse);
            JsonNode root = mapper.readTree(coreBankResponse);
            int creditScore = root.path("credit_score").asInt();

            req.setCreditScore(creditScore);
            repository.save(req);
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse CoreBank Response JSON", e);
        }

        workflowStatusService.updateWorkflowStatus(
                applicationId, "CREDIT_RATING", "APPROVED");
    }
}
