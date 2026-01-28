# Credit Card Request & Approval Workflow

This document explains, step by step, how our credit-card request process runs through Activiti in a Spring Boot application. Refer to the diagram below as you read each phase of the flow.

![Credit Card Workflow](../../Diagrams/Workflow_Diagram.png)

---

## 1. Customer Submission

1. **Customer UI (`/start`)**  
   - The customer fills out and submits the credit-card application form.  
   - Behind the scenes, we persist a new **`CreditCardRequest`** record in our local database with status **`STARTED`** and kick off an Activiti process instance.  

---

## 2. Automatic “Update CIB Score” (Service Task)

1. The process immediately hits a **service task** labeled **“Update CIB Score.”**  
2. This task calls the external CIB backend to fetch the applicant’s credit score.  
3. The returned score is stored in our database and a process variable (`cibScore`) is set.

---

## 3. CIB Manager Approval (User Task)

1. Next, the flow pauses at the **“CIB Credit Request Approval”** human task, exposed via the Manager UI at `/{id}/workflow`.  
2. A manager reviews the applicant’s data and the fetched CIB score.  
3. They either **Approve** or **Reject**, setting the process variable `cibApproved = true | false`.

---

## 4. Gateway: CIB Decision

- **If `cibApproved == false`**  
  The workflow jumps to the final **“Update Status & End”** task, marks the request **REJECTED**, and completes.  
- **If `cibApproved == true`**  
  The workflow continues to the next phase.

---

## 5. Automatic “Update CoreBank Rating” (Service Task)

1. The **“Update Credit Rating”** service task calls CoreBank’s backend service.  
2. It retrieves a refined credit rating based on the existing score and other factors.  
3. The new rating is saved in our database and the variable `creditRating` is updated.

---

## 6. Credit Rating Approval (User Task)

1. The flow pauses at the **“Credit Rating Approval”** user task (`/{id}/workflow`).  
2. A manager reviews the computed credit rating.  
3. They set `creditRatingApproved = true | false`.

---

## 7. Gateway: Rating Decision

- **If `creditRatingApproved == false`**  
  Route to **“Update Status & End”**, mark **REJECTED**, and finish.  
- **If `creditRatingApproved == true`**  
  Proceed to credit-limit calculation.

---

## 8. Automatic “Update Credit Limit” (Service Task)

1. The **“Update Credit Limit”** service task invokes our Business Rules Engine (BRE).  
2. The BRE returns a recommended credit limit.  
3. We save that limit to the database and update the process variable `approvedLimit`.

---

## 9. Credit Limit Approval (User Task)

1. The flow stops at **“Credit Limit Approval”** (`/{id}/workflow`).  
2. A manager gives final sign-off on the proposed credit limit.  
3. They set `limitApproved = true | false`.

---

## 10. Finalize & End (Service Task + End Event)

1. The **“Update Status”** service task reads the final approval flags:  
   - Any **Reject** at CIB, Rating, or Limit → mark the request **REJECTED**.  
   - All approvals → mark the request **APPROVED** with the granted limit.  
2. We persist the final status in the database.  
3. The process instance ends.

---