package com.bank.creditCardRequest.Tasks;

import com.bank.creditCardRequest.Models.CreditCardRequest;
import com.bank.creditCardRequest.Repositories.CreditCardRequestRepository;
import com.bank.creditCardRequest.Responses.Response;
import com.fasterxml.jackson.databind.JsonNode;
import org.activiti.engine.delegate.DelegateExecution;
import org.activiti.engine.delegate.JavaDelegate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.RequestBody;

@Component
public class BusinessRulesEngineCreditLimitRequestTask implements JavaDelegate {

   @Autowired
   private CreditCardRequestRepository creditCardRequestRepository;

   @Override
   public void execute(DelegateExecution execution) {
       System.out.println("Executing Business Rules Engine credit limit request");
   }

   public Response updateStatus(@RequestBody JsonNode requestBody) {
       Response response = new Response();
       String applicationId = requestBody.get("application_id").asText();
       String workflowStatus = requestBody.get("workflow_update_to").asText();

       CreditCardRequest request = creditCardRequestRepository.findByApplicationId(applicationId);
       if (request != null) {
           request.setWorkflowStatus(workflowStatus);
           creditCardRequestRepository.save(request);
           response.setWorkflow_status(workflowStatus);
           System.out.println("Updated workflow status in DB: " + workflowStatus);
       } else {
           response.setWorkflow_status("Invalid application_id");
       }

       return response;
   }
}
