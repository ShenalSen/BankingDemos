package com.bank.creditCardRequest.Services;

import com.bank.creditCardRequest.Models.CreditCardRequest;
import com.bank.creditCardRequest.Repositories.CreditCardRequestRepository;
import org.activiti.engine.RepositoryService;
import org.activiti.engine.RuntimeService;
import org.activiti.engine.TaskService;
import org.activiti.engine.repository.Deployment;
import org.activiti.engine.task.Task;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class CreditCardWorkflowService {

    @Autowired
    private RuntimeService runtimeService;
    @Autowired
    private TaskService taskService;
    @Autowired
    private CreditCardRequestRepository repository;
    @Autowired
    private RepositoryService repositoryService;

    public String startRequest(CreditCardRequest req) {
        req.setStatus("PENDING");
        req.setWorkflowStatus("STARTED");
        if (req.getApplicationId() == null || req.getApplicationId().isEmpty()) {
            req.setApplicationId(UUID.randomUUID().toString());
        }
        repository.save(req);

        List<Deployment> deployments = repositoryService.createDeploymentQuery()
                .deploymentName("creditCardRequestProcess")
                .list();

        if (deployments.isEmpty()) {
            repositoryService.createDeployment()
                    .name("creditCardRequestProcess")
                    .addClasspathResource("processes/credit_card_request.bpmn20.xml")
                    .deploy();
            System.out.println("Process deployed successfully.");
        } else {
            System.out.println("Process is already deployed.");
        }

        Map<String, Object> vars = new HashMap<>();
        vars.put("applicationId", req.getApplicationId());
        vars.put("ssn", req.getSocialSecurityNumber());
        vars.put("status", "STARTED");
        runtimeService.startProcessInstanceByKey("creditCardRequestProcess", vars);
        return req.getApplicationId();
    }

    public void approveCIB(String applicationId, boolean approved) {
        System.out.println("Approving CIB " + approved);
        Task task = getCurrentTask(applicationId, "cibApproval");
        if (task == null)
            throw new RuntimeException("No CIB Approval task found.");
        String status;
        if (approved) {
            status = "CIB_APPROVED";
        } else {
            status = "REJECTED";
        }
        Map<String, Object> vars = Map.of("cibApproved", approved, "applicationId", applicationId, "status", status);
        taskService.complete(task.getId(), vars);
    }

    public void approveRating(String applicationId, boolean approved) {
        System.out.println("Approving Rating " + approved);
        Task task = getCurrentTask(applicationId, "creditRatingApproval");
        if (task == null)
            throw new RuntimeException("No Credit Rating Approval task found.");
        String status;
        if (approved) {
            status = "CREDIT_RATING_APPROVED";
        } else {
            status = "REJECTED";
        }
        Map<String, Object> vars = Map.of("creditRatingApproved", approved, "applicationId", applicationId, "status",
                status);
        taskService.complete(task.getId(), vars);
    }

    public void approveLimit(String applicationId, boolean approved) {
        System.out.println("Approving Limit " + approved);
        Task task = getCurrentTask(applicationId, "creditLimitApproval");
        if (task == null)
            throw new RuntimeException("No Credit Limit Approval task found.");
        String status;
        if (approved) {
            status = "CREDIT_LIMIT_APPROVED";
        } else {
            status = "REJECTED";
        }
        Map<String, Object> vars = Map.of("limitApproved", approved, "applicationId", applicationId, "status", status);
        taskService.complete(task.getId(), vars);
    }

    public String getWorkflowStatus(String applicationId) {
        List<Task> tasks = taskService.createTaskQuery()
                .includeProcessVariables()
                .list();

        for (Task task : tasks) {
            Object appIdVar = runtimeService.getVariable(task.getProcessInstanceId(), "applicationId");
            if (appIdVar != null && appIdVar.equals(applicationId)) {
                Object statusVar = runtimeService.getVariable(task.getProcessInstanceId(), "status");
                return statusVar != null ? statusVar.toString() : "UNKNOWN";
            }
        }

        CreditCardRequest request = repository.findByApplicationId(applicationId);
        return request != null ? request.getWorkflowStatus() : "NOT_FOUND";
    }


    public CreditCardRequest getRequestById(String id) {
        return repository.findByApplicationId(id);
    }

    private Task getCurrentTask(String applicationId, String taskDefKey) {
        List<Task> tasks = taskService.createTaskQuery()
                .taskDefinitionKey(taskDefKey)
                .includeProcessVariables()
                .list();
        for (Task task : tasks) {
            Object appIdVar = runtimeService.getVariable(task.getProcessInstanceId(), "applicationId");
            if (appIdVar != null && appIdVar.equals(applicationId)) {
                return task;
            }
        }
        return null;
    }
}
