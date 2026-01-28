# Readme
# Project Deployment Guide

This guide provides detailed instructions for deploying the project locally with Micro Integrator or in a Dockerized environment.

## Pre-requisites

Before starting the deployment process, make sure you have done the followings:

1. **Micro Integrator extension for VS code** : Install the micro integrator extension from the VS code marketplace for project development. \
[Link to download](https://marketplace.visualstudio.com/items?itemName=WSO2.micro-integrator)

2. **MI 4.4.0** : Download and install Micro Integrator to integrate microservices. \
[Link to download](https://wso2.com/micro-integrator/)

3. **APIM 4.4.0** : Download and install API Manager for managing APIs. \
[Link to download](https://wso2.com/api-manager/)

4. **Ballerina 2201.12.2** : Download and install Ballerina to run the services \
[Link to download](https://ballerina.io/downloads/)

5. **Docker** : Download and install Docker for containerizing and managing applications \
[Link to download](https://docs.docker.com/engine/install/)

6. **Postman collection** : Download the postman collection (BankingDemo.postman_collection) \
[Link to postman collection](https://github.com/wso2-enterprise/presales-pocs/blob/bankingdemobuild/BankingDemos/Postman%20Collection/BankingDemo.postman_collection.json)

This project covers four main use cases in the banking industry

[Use Case 1 (Version 1) - Credit Card Request And Approval](./Usecase_1_CreditCard_Request_and_approval/version_1/) \
This use case demonstrates the implementation of a Credit Card Request process and the Approval process on the Credit Card Applications.

**Features:**
- External Service Integration
- Handling endpoint failures
- Service Chaining
- Building payloads
- Response filtering
- Exposing the Integration Service as a Managed API on API Manager


**Mediators used:**

| Mediator                | Purpose    |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| PayloadFactory Mediator | Dynamically generates JSON payloads to send through endpoints |
| Call Mediator           | Sends messages out of the Micro Integrator to an external   service.  |
| Filter Mediator         | Checks user's validity from the JSON response of the Core Bank Service , Checks the JSON response from the Business Rules Engine to accept or reject the credit card application. |
|Sequence Mediator | It refers to an already defined sequence element, which is used to invoke a named sequence of mediators|
| Property Group Mediator |  Modifies and sets properties, enabling the transfer of information between mediators and tasks in the workflow.
| Error Sequence          | Executes the ErrorSeq (Error Sequence) if any of the endpoints fail.  | 

---

[Use Case 1 (Version 2) - Credit Card Request And Approval with workflow engine](./Usecase_1_CreditCard_Request_and_approval/version_2/) \
This use case demonstrates the implementation of a Credit Card Request process and the Approval process on the Credit Card Applications with workflow engine.

**Features:**
- External Service Integration
- Handling endpoint failures
- Service Chaining
- Building payloads
- Response filtering
- Activiti workflow engine Integration
- Exposing the Integration Service as a Managed API on API Manager

**Mediators used:**

| Mediator                | Purpose    |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| PayloadFactory Mediator | Dynamically generates JSON payloads to send through endpoints |
| Call Mediator           | Sends messages out of the Micro Integrator to an external   service.  |
| Filter Mediator         | Checks user's validity from the JSON response of the Core Bank Service , Checks the JSON response from the Business Rules Engine to accept or reject the credit card application. |
|Sequence Mediator | It refers to an already defined sequence element, which is used to invoke a named sequence of mediators|
| Property Group Mediator |  Modifies and sets properties, enabling the transfer of information between mediators and tasks in the workflow.
| Error Sequence          | Executes the ErrorSeq (Error Sequence) if any of the endpoints fail.  |

---

[Use Case 2 - Credit Card Payment](./Usecase_2_CreditCard_Payment/) \
This use case demonstrates the implementation of a Credit Card payment process.

**Features:**
- External Service Integration
- Handling endpoint failures
- Service Chaining
- Building payloads
- Response filtering
- Sending email
- Exposing the Integration Service as a Managed API on API Manager

**Mediators and Connectors used:**

| Mediator                | Purpose    |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| PayloadFactory Mediator | Dynamically generates JSON payloads to send through endpoints |
| Call Mediator           | Sends messages out of the Micro Integrator to an external   service.  |
| Filter Mediator         | Checks user's fraud details from the JSON response of the Fraud Risk Management (FRM) System. |
|Email Connector | Sends email to the Online Banking System if the payment is successful and sends email to the card holder and the Online Banking System if it's failed.|
| Property Group Mediator |  Modifies and sets properties, enabling the transfer of information between mediators and tasks in the workflow.
| Error Sequence          | Executes the ErrorSeq (Error Sequence) if any of the endpoints fail.  |

---

[Use Case 3 - Credit Card Status Tracking](./Usecase_3_CreditCard_Status_tracking/) \
This use case demonstrates the implementation of a Credit Card registration Status tracking.

**Features:**
- External Service Integration
- Handling endpoint failures
- Service Chaining
- Building payloads
- Response filtering
- Exposing the Integration Service as a Managed API on API Manager

**Mediators used:**

| Mediator                | Purpose    |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| PayloadFactory Mediator | Dynamically generates JSON payloads to send through endpoints |
| Call Mediator           | Sends messages out of the Micro Integrator to an external   service.  |
| Filter Mediator         | Checks validity of the application id from the JSON response of the Credit Management System (CMS)  |
| Property Group Mediator |  Modifies and sets properties, enabling the transfer of information between mediators and tasks in the workflow.
| Error Sequence          | Executes the ErrorSeq (Error Sequence) if any of the endpoints fail.  |

---

[Use Case 4 - CustomerAPI](./Usecase_4_CustomerAPI/)  
This use case demonstrates the implementation of a basic Customer Management API. 

**Features:**
- CRUD operations (Create, Read, Update, Delete)
- Error handling for service failures
- Response formatting
- Exposing the Customer Management Service as a Managed API on API Manager

---

[Use Case 5 - AccountsAPI](./Usecase_5_AccountsAPI/) \
This use case demonstrates the implementation of an Account Management API. This service supports operations like creating accounts, retrieving account details, updating account information, and managing funds (deposits, withdrawals, transfers). It is also exposed through **API Manager (APIM)**.

---
