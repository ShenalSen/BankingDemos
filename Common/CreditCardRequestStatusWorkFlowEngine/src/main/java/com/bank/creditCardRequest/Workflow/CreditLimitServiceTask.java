package com.bank.creditCardRequest.Workflow;

import com.bank.creditCardRequest.Configs.SpringContext;
import com.bank.creditCardRequest.Models.CreditCardRequest;
import com.bank.creditCardRequest.Repositories.CreditCardRequestRepository;
import com.bank.creditCardRequest.Services.BusinessRulesEngineService;
import com.bank.creditCardRequest.Services.WorkflowStatusService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.activiti.engine.delegate.DelegateExecution;
import org.activiti.engine.delegate.JavaDelegate;

public class CreditLimitServiceTask implements JavaDelegate {

    private final CreditCardRequestRepository repository;
    private final WorkflowStatusService workflowStatusService;
    private final BusinessRulesEngineService service;

    public CreditLimitServiceTask() {
        this.repository = SpringContext.getBean(CreditCardRequestRepository.class);
        this.workflowStatusService = SpringContext.getBean(WorkflowStatusService.class);
        this.service = SpringContext.getBean(BusinessRulesEngineService.class);
    }

    @Override
    public void execute(DelegateExecution execution) {
        System.out.println("CreditLimitServiceTask execute");
        String applicationId = (String) execution.getVariable("applicationId");

        CreditCardRequest req = repository.findByApplicationId(applicationId);

        ObjectMapper mapper = new ObjectMapper();
        try {
            String businessRulesEngineResponse = service.businessRulesEngineServiceEP(req.getCustomerId()).block();
            System.out.println(">>> Business Rules: " + businessRulesEngineResponse);
            JsonNode root = mapper.readTree(businessRulesEngineResponse);
            int approved_credit_limit = root.path("approved_credit_limit").asInt();

            req.setApprovedCreditLimit(approved_credit_limit);
            repository.save(req);
            workflowStatusService.updateWorkflowStatus(
                    applicationId, "CREDIT_LIMIT", "APPROVED");
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse businessRulesEngineResponse  JSON", e);
        }

    }
}
