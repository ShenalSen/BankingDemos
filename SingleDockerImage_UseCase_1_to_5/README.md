# WSO2 API Manager (APIM) & Micro Integrator (MI) Banking Demo – Docker Setup

This documentation provides a comprehensive guide to running a banking demo using WSO2 API Manager (APIM) and Micro Integrator (MI) in Docker. The demo covers five core banking use cases and includes a user interface for easy testing.

---

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Project Structure](#project-structure)
4. [Configuration](#configuration)
5. [Building Docker Images](#building-docker-images)
6. [Running the Containers](#running-the-containers)
7. [Exposing Services via APIM](#exposing-services-via-apim)
8. [Testing the APIs](#testing-the-apis)
9. [Cleanup](#cleanup)
10. [Troubleshooting](#troubleshooting)

---

## Overview

This project is a modern banking management system built with a microservices architecture. It uses **WSO2 API Manager** and **WSO2 Micro Integrator** for API management and integration, along with backend services developed in **Ballerina**, **Go**, and **Spring Boot** (with the Activiti workflow engine). The frontend is built using **React** and **TypeScript**. The platform supports four user roles: **Customer, Admin, Manager,** and **Teller**, each with their own portal for managing accounts, credit card requests, approvals, and transactions.


---

This demo simulates a banking environment with the following use cases:

1. **Credit Card Request** – Request and approval process for credit cards.
2. **Credit Card Payment** – Process credit card payments.
3. **Credit Card Status Tracking** – Track the status of credit card applications.
4. **Customer API** – Manage customer information.
5. **Account API** – Manage bank account information.

Both backend APIs and a user-friendly frontend are included.

---

### Customer Portal — Functionalities

The **Customer Portal** enables bank customers to independently manage their financial information and requests. Features include:

- **Account Management:**
  - View detailed personal profile information.
  - Access and review all linked account details.

- **Credit Card Services:**
  - Request a new credit card through an easy-to-use application process.
  - Track the status of all credit card requests, including updates on approval or rejection.
  - View reasons for rejection or details of acceptance for requested credit cards.

- **Credit Card Payments:**
  - Make payments on approved credit cards directly within the portal.

---

### Admin Portal — Functionalities

The **Admin Portal** offers comprehensive administrative control over bank customer and account management. Admin users can:

- **Customer & Account Management:**
  - Create new customer profiles and associated bank accounts.
  - Edit existing customer and account details as required.

---

### Manager Portal — Functionalities

The **Manager Portal** is designed for high-level oversight and approval workflows related to credit card requests. Manager users can:

- **Credit Card Request Oversight:**
  - View a comprehensive list of all credit card requests submitted by customers.
  - Access detailed information about each request to make informed decisions.

- **Approval Workflow:**
  - Approve or reject customer credit card applications.
  - Complete a three-stage approval process for each credit card request, which includes:
    - **CIB Score Approval**
    - **Credit Rating Approval**
    - **Credit Limit Approval**
  - Track and manage the progress of each approval stage.

---

### Teller Portal — Functionalities

The **Teller Portal** streamlines day-to-day banking transactions for front-line staff. Teller users can:

- **Transactional Services:**
  - Perform withdrawals and deposits on behalf of specific customers.

---

## Prerequisites

- **Docker** installed on your system.
- Basic understanding of WSO2 APIM and MI.
- (Optional) Familiarity with OpenAPI and RESTful APIs.

---

## Project Structure

- BankingDemos – Main project folder.
  - `Common/` – Shared configuration and resources.
  - `SingleDockerImage_UseCase_1_to_5/` – Docker setup for all use cases.
    - `API_Definitions/` – OpenAPI definitions for APIs.
    - `Single_Docker_Image/` – Dockerfile and related scripts.
    - `Bank_Application/` - React application for user interface.

---

## Configuration

### Hosts File Configuration

If you are doing local deployment, add the following entries to your system's hosts file:

```plaintext
127.0.0.1 core-bank
127.0.0.1 cms
127.0.0.1 cib
127.0.0.1 bre
127.0.0.1 mysql
127.0.0.1 frm
127.0.0.1 workflow-engine
127.0.0.1 crm
127.0.0.1 digital-wallet
```

These entries are necessary to map the service names to the local host during local deployment.

**Windows**: Add to `C:\Windows\System32\drivers\etc\hosts` (requires administrator privileges)

**Linux/Mac**: Add to `/etc/hosts`

### Line Ending Configuration

For proper Docker execution across different operating systems, ensure correct line endings for shell scripts:

**If you are using Windows**: Change the line endings from "CRLF" to "LF" for all `.sh` files under the `BankingDemos\SingleDockerImage_UseCase_1_to_5\Single_Docker_Image` folder.

**If you are using Linux**: Change the line endings from "LF" to "CRLF" for all `.sh` files under the `BankingDemos\SingleDockerImage_UseCase_1_to_5\Single_Docker_Image` folder.

**For individual use case testing**: If you are testing the 5 use cases one by one, you need to make the above line ending changes to `.sh` files under the "SingleDockerImage" folder of the relevant use case.

### Database Configuration

Edit [Config.toml](/BankingDemos/Common/Config.toml):

```toml
username="bank_user"
password="bank_password"
port=3306
host="DB_HOSTNAME"
database="banking_db"
```

- Ensure `host` is set to `"DB_HOSTNAME"` (it will be replaced at runtime).

#### Workflow Engine Configuration

Edit [application.properties](/BankingDemos/Common/CreditCardRequestStatusWorkFlowEngine/src/main/resources/application.properties):

```properties
spring.datasource.url=jdbc:mysql://DB_HOSTNAME:3306/banking_db
spring.datasource.username=bank_user
spring.datasource.password=bank_password
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
```

#### Email Connector (Usecase_2_CreditCard_Payment)

1. Go to `Usecase_2_CreditCard_Payment/Integration_Project/CreditCardPayment/src/main/wso2mi/artifacts/local-entries/smtpconnection.xml`.
2. Configure with either:
   - **App password**: Use your email and app password.
   - **Sandbox**: Use sandbox credentials.

---

## Building Docker Images

1. **Export Integration Projects**:  
   In each integration project, open the project using VS Code with the MI extension enabled, then click the **Export** button on the Project Overview page.

   - [CreditCardRequestAndApproval](../Usecase_1_CreditCard_Request_and_approval/version_1/Integration_Project/)
   - [CreditCardRequest](../Usecase_1_CreditCard_Request_and_approval/version_2/Integration_Project/)
   - [CreditCardPayment](../Usecase_2_CreditCard_Payment/Integration_Project/)
   - [CreditCardStatusTracking](../Usecase_3_CreditCard_Status_Tracking/Integration_Project/)

2. **Build the Docker Image**:  



   From the `BankingDemos` directory, run:

   ```bash
   docker build -t banking-demo -f SingleDockerImage_UseCase_1_to_5/Single_Docker_Image/Dockerfile .
   ```

---

## Running the Containers

Start the demo with:

```bash
docker run --name BankingDemo -p 9090:9090 -p 9091:9091 -p 9092:9092 -p 9093:9093 -p 9094:9094 -p 9095:9095 -p 9096:9096 -p 8090:8090 -p 8253:8253 -p 8254:8254 -p 8290:8290 -p 9164:9164 -p 3307:3306 -p 9446:9446 -p 8246:8246 -p 8283:8283 -p 1025:1025 -p 8025:8025 -p 5173:5173 banking-demo
```

---

## Exposing Services via APIM

### Step 1: Publish the APIs

1. Go to **API Publisher**: [https://localhost:9446/publisher](https://localhost:9446/publisher)
2. Log in with `admin:admin`.

#### For Credit Card Request, Payment, and Status Tracking

- Navigate to **Services**: [https://localhost:9446/publisher/service-catalog](https://localhost:9446/publisher/service-catalog)
- Select the relevant service and create an API.

  - **Credit Card Request**: `CreditCardRequestAPI`
  - **Credit Card Request and Approval**: `CreditCardRequestAndApprovalAPI`
  - **Credit Card Payment**: `CreditCardPaymentAPI`
  - **Credit Card Status Tracking**: `CreditCardStatusTrackingAPI`

- Before deploying each of these APIs, enable OAuth2:
  - For each API, go to `Develop > API Configuration > Runtime > Application Level Security`.
  - Check the box for **OAuth2** to enable it and save the changes.

#### For Customer API and Account API

- Go to **APIs**: [https://localhost:9446/publisher/apis](https://localhost:9446/publisher/apis)
- Click **Create API** > **Import OpenAPI Definition**.
- Upload the OpenAPI file from `API_Definitions/`.
- Fill in API details:
  - **Customer API Endpoint:** `http://localhost:9092/crm/`
  - **Account API Endpoint:** `http://localhost:9093/`
  - **Credit Card Management API Endpoint:** `http://localhost:9090/cms/`
- Create the API.

### Step 2: Deploy and Publish

1. Go to the API details page.
2. For each service, click **Deployments** > Add deployment to the default Gateway.
   - then navigate to **Lifecycle** under Publish and click **Publish**.

---

## Testing the APIs

### Step 1: API Developer Portal

- Go to [https://localhost:9446/devportal](https://localhost:9446/devportal)
- Log in with `admin:admin`.
- Select `Bank Application` from the list of applications.
- ## Subscribe to the API with an application.

### Step 2: User Interface

- Open [http://localhost:5173/](http://localhost:5173/)
- Use the provided sample data to test all use cases interactively.

### Step 3: Postman Collection

- Import the Postman collection from `BankingDemos/Postman Collection/BankingDemo.postman_collection.json`.

#### Example scenarios for testing:

- Credit Card Payment
  - Success Example
    ```json
    {
      "creditCard": {
        "number": "1234-5678-9012-3456",
        "expirationDate": "12/24",
        "cvv": "123"
      },
      "amount": 100.0,
      "currency": "USD",
      "merchant_id": "MERCHANT123",
      "merchant_name": "Example Store"
    }
    ```
  - Fraud Detected Example
    ```json
    {
      "creditCard": {
        "number": "1234-5678-9012-3458",
        "expirationDate": "12/23",
        "cvv": "678"
      },
      "amount": 150.0,
      "currency": "USD",
      "merchant_id": "MERCHANT123",
      "merchant_name": "Example Store"
    }
    ```

---

## Cleanup

To stop and remove the containers:

```bash
docker stop BankingDemo
docker rm BankingDemo
```

---

## Troubleshooting

- **Port Conflicts:** Ensure ports (e.g., 9446, 5173) are not used by other applications.
- **Database Connection Issues:** Double-check `Config.toml` and `application.properties` for correct credentials and hostnames.
- **UI Not Loading:** Make sure the container is running and port 5173 is exposed.

---

## Additional Resources

- [WSO2 APIM Documentation](https://apim.docs.wso2.com/)
- [WSO2 MI Documentation](https://mi.docs.wso2.com/)

---

This README should help you set up, run, and test the full banking demo, including both backend APIs and the user interface. If you have questions or need further clarification, please refer to the official WSO2 documentation or contact the project maintainers.

---
