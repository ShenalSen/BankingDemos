package com.bank.creditCardRequest.Workflow;

import com.bank.creditCardRequest.Configs.SpringContext;
import com.bank.creditCardRequest.Models.CreditCardRequest;
import com.bank.creditCardRequest.Repositories.CreditCardRequestRepository;
import org.activiti.engine.delegate.DelegateExecution;
import org.activiti.engine.delegate.JavaDelegate;

// NO @Component, NO @Autowired here
public class UpdateStatusServiceTask implements JavaDelegate {

    private final CreditCardRequestRepository repository;

    public UpdateStatusServiceTask() {
        this.repository = SpringContext.getBean(CreditCardRequestRepository.class);
    }

    @Override
    public void execute(DelegateExecution execution) {
        System.out.println("Update status service execute");
        String applicationId = (String) execution.getVariable("applicationId");
        String status = (String) execution.getVariable("status");

        CreditCardRequest req = repository.findByApplicationId(applicationId);

        if (status.equals("CREDIT_LIMIT_APPROVED")) {
            req.setStatus("APPROVED");
        } else if (status.equals("REJECTED")) {
            req.setStatus("REJECTED");
        }

        System.out.println(" >> Updated status service " + status);
        req.setWorkflowStatus(status);

        repository.save(req);

    }
}
