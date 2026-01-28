package com.bank.creditCardRequest.Controllers;

import com.bank.creditCardRequest.Dto.CreditCardRequestDto;
import com.bank.creditCardRequest.Models.CreditCardRequest;
import com.bank.creditCardRequest.Responses.StatusResponse;
import com.bank.creditCardRequest.Services.CreditCardWorkflowService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/credit-card")
public class CreditCardWorkflowController {

    @Autowired
    private CreditCardWorkflowService service;

    @PostMapping("/start")
    public ResponseEntity<String> start(@RequestBody CreditCardRequestDto req) {
        CreditCardRequest entity = req.toEntity();
        return ResponseEntity.ok(service.startRequest(entity));
    }

    @PostMapping("/{id}/workflow")
    public ResponseEntity<String> workflow(@PathVariable("id") String id, @RequestParam boolean approved) {

        String status = service.getWorkflowStatus(id);
        System.out.println("[CURRENT WORKFLOW STATUS] " + status);

        switch (status) {
            case "STARTED":
                service.approveCIB(id, approved);
                return ResponseEntity.ok("CIB Approval processed");
            case "CIB_APPROVED":
                service.approveRating(id, approved);
                return ResponseEntity.ok("Credit Rating Approval processed");
            case "CREDIT_RATING_APPROVED":
                service.approveLimit(id, approved);
                return ResponseEntity.ok("Credit Limit Approval processed");
            default:
                return ResponseEntity.badRequest().build();
        }

    }

    @GetMapping("/{id}/status")
    public ResponseEntity<StatusResponse> getStatus(@PathVariable("id") String id) {
        CreditCardRequest req = service.getRequestById(id);
        StatusResponse entity = new StatusResponse();
        String workflowStatus = service.getWorkflowStatus(id);
        entity.setStatus(workflowStatus);

        if (req.getStatus().equals("APPROVED")) {
            entity.setMessage("Your credit card request has been approved successfully! and approved credit limit is $"
                    + req.getApprovedCreditLimit());
            return ResponseEntity.ok(entity);
        } else if (req.getStatus().equals("REJECTED")) {
            entity.setMessage("Unfortunately, your credit card request has been rejected.");
            return ResponseEntity.ok(entity);
        } else {
            switch (workflowStatus) {
                case "STARTED":
                    entity.setMessage("Your credit card request has been received and processing has started.");
                    return ResponseEntity.ok(entity);

                case "CIB_APPROVED":
                    entity.setMessage(
                            "Your request has passed the initial bank verification (CIB Approved). Awaiting credit rating approval.");
                    return ResponseEntity.ok(entity);

                case "CREDIT_RATING_APPROVED":
                    entity.setMessage("Your credit rating has been approved. Final processing is underway.");
                    return ResponseEntity.ok(entity);
                default:
                    return ResponseEntity.badRequest().build();
            }
        }
    }
}
