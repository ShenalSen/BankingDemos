package com.bank.creditCardRequest.Workflow;

import com.bank.creditCardRequest.Configs.SpringContext;
import com.bank.creditCardRequest.Services.CIBScoreService;
import org.activiti.engine.delegate.DelegateExecution;
import org.activiti.engine.delegate.JavaDelegate;

public class CIBScoreServiceTask implements JavaDelegate {

    private final CIBScoreService service;

    public CIBScoreServiceTask() {
        this.service = SpringContext.getBean(CIBScoreService.class);
    }

    @Override
    public void execute(DelegateExecution execution) {
        System.out.println("CIBScoreServiceTask execute");
        String applicationId = (String) execution.getVariable("applicationId");
        String ssn = (String) execution.getVariable("ssn");
        System.out.println(">>> CIB Score for " + applicationId);
        String cibResponse = service.cibRequestEP(ssn).block();
        System.out.println(">>> CIB Response: " + cibResponse);

    }
}
