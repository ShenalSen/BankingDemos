package com.bank.creditCardRequest.Services;

import org.springframework.stereotype.Service;

@Service
public class WorkflowStatusService {
    public void updateWorkflowStatus(String applicationId, String step, String status) {
        System.out.printf("[WORKFLOW STATUS] %s at %s: %s\n", applicationId, step, status);
    }
}
