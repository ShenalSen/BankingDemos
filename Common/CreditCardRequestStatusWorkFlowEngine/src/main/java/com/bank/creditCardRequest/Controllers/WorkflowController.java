package com.bank.creditCardRequest.Controllers;

import com.bank.creditCardRequest.Models.CreditCardRequest;
import com.bank.creditCardRequest.Repositories.CreditCardRequestRepository;
import com.fasterxml.jackson.databind.JsonNode;
import java.util.List;
import com.bank.creditCardRequest.Responses.Response;
import com.bank.creditCardRequest.Tasks.BusinessRulesEngineCreditLimitRequestTask;
import com.bank.creditCardRequest.Tasks.CIBCreditScoreRequestTask;
import com.bank.creditCardRequest.Tasks.CoreBankCreditRatingRequestTask;
import org.activiti.engine.RepositoryService;
// import org.activiti.engine.RuntimeService;
import org.activiti.engine.delegate.DelegateExecution;
import org.activiti.engine.delegate.JavaDelegate;
import org.activiti.engine.repository.Deployment;
// import org.activiti.engine.runtime.ProcessInstance;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/workflow")
public class WorkflowController implements JavaDelegate {

   // @Autowired
   // private RuntimeService runtimeService;
   @Autowired
   private RepositoryService repositoryService;
   @Autowired
   private CreditCardRequestRepository creditCardRequestRepository;

   @Autowired
   private BusinessRulesEngineCreditLimitRequestTask businessRulesEngineCreditLimitRequestTask;
   @Autowired
   private CIBCreditScoreRequestTask cibCreditScoreRequestTask;
   @Autowired
   private CoreBankCreditRatingRequestTask coreBankCreditRatingRequestTask;

   @Override
   public void execute(DelegateExecution execution) {
       // Logic for executing the workflow tasks
   }

   @PostMapping("/start/{application_id}")
   public Response startWorkflow(@PathVariable("application_id") String application_id) {
       Response response = new Response();

       try {
           List<Deployment> deployments = repositoryService.createDeploymentQuery()
                   .deploymentName("CreditCardRequestWorkflow")
                   .list();

           if (deployments.isEmpty()) {
               repositoryService.createDeployment()
                       .name("CreditCardRequestWorkflow")
                       .addClasspathResource("processes/CreditCardRequestWorkflow.bpmn20.xml")
                       .deploy();
               System.out.println("Process deployed successfully.");
           } else {
               System.out.println("Process is already deployed.");
           }

           // ProcessInstance processInstance =
           // runtimeService.startProcessInstanceByKey("CreditCardRequestWorkflow",
           // application_id);

           // Retrieve request from DB
           CreditCardRequest request = creditCardRequestRepository.findByApplicationId(application_id);
           if (request != null) {
               request.setWorkflowStatus("Workflow started for application id " + application_id
                       + " pending at CIB score request approval");
               creditCardRequestRepository.save(request);
               response.setWorkflow_status(request.getWorkflowStatus());
               System.out.println(request.getWorkflowStatus());
           } else {
               response.setWorkflow_status("No request found for application id " + application_id);
           }

       } catch (Exception e) {
           e.printStackTrace();
           response.setWorkflow_status("Error: " + e.getMessage());
       }
       return response;
   }

   @PostMapping("/cibRequest/{application_id}")
   public Response cibRequest(@PathVariable("application_id") String application_id,
           @RequestBody JsonNode requestBody) {
       Response response = new Response();
       try {
           cibCreditScoreRequestTask.execute(null);
           response = cibCreditScoreRequestTask.updateStatus(requestBody);

           // Update the status in DB
           CreditCardRequest request = creditCardRequestRepository.findByApplicationId(application_id);
           if (request != null) {
               request.setWorkflowStatus("CIB score request approved");
               creditCardRequestRepository.save(request);
           }

       } catch (Exception e) {
           e.printStackTrace();
       }
       return response;
   }

   @PostMapping("/creditRating/{application_id}")
   public Response requestCreditRating(@PathVariable("application_id") String application_id, @RequestBody JsonNode requestBody) {
       Response response = new Response();
       try {
           coreBankCreditRatingRequestTask.execute(null);
           response = coreBankCreditRatingRequestTask.updateStatus(requestBody);

           // Update the status in DB
           CreditCardRequest request = creditCardRequestRepository.findByApplicationId(application_id);
           if (request != null) {
               request.setWorkflowStatus("Credit rating request approved");
               creditCardRequestRepository.save(request);
           }

       } catch (Exception e) {
           e.printStackTrace();
       }
       return response;
   }

   @PostMapping("/creditLimit/{application_id}")
   public Response requestCreditLimit(@PathVariable("application_id") String application_id, @RequestBody JsonNode requestBody) {
       Response response = new Response();
       try {
           businessRulesEngineCreditLimitRequestTask.execute(null);
           response = businessRulesEngineCreditLimitRequestTask.updateStatus(requestBody);

           // Update the status in DB
           CreditCardRequest request = creditCardRequestRepository.findByApplicationId(application_id);
           if (request != null) {
               request.setWorkflowStatus("Credit limit request approved");
               creditCardRequestRepository.save(request);
           }

       } catch (Exception e) {
           e.printStackTrace();
       }
       return response;
   }

   @GetMapping("/status/{application_id}")
   public Response checkWorkflowStatus(@PathVariable("application_id") String application_id) {
       Response response = new Response();
       try {
           CreditCardRequest request = creditCardRequestRepository.findByApplicationId(application_id);
           if (request != null) {
               response.setWorkflow_status(request.getWorkflowStatus());
           } else {
               response.setWorkflow_status("Invalid application id " + application_id);
           }
       } catch (Exception e) {
           e.printStackTrace();
           response.setWorkflow_status("Error: " + e.getMessage());
       }
       return response;
   }
}
