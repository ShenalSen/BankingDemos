
# Use Case 1 (Version 1) - Credit Card Request And Approval

## Overview

This use case demonstrates the implementation of a Credit Card Request process and the Approval process on the Credit Card Applications.

When a user submits a credit card request, the system initiates a validation check with the Core Banking System to verify the accuracy of the provided user details. In the event of invalid information, the system prompts the user to complete the registration process.

Upon successful validation, the Credit Card Management System (CMS) generates a unique application ID for the request and stores it in a file marked with an "in approval" status. Subsequently, the Credit Information Bureau (CIB) provides the user's credit score details, followed by the Core Banking System supplying additional credit score information.

Then, the Business Rules Engine assesses the user's credit score and credit rating to determine the approval status of the request. If the request meets the approval criteria, the system responds with comprehensive request details, including the approved credit limit. Concurrently, the Credit Card Management System updates the request status to reflect approval.

In cases where the Business Rules Engine rejects the request due to an insufficient credit rating, the response includes the reason for the rejection. The Credit Card Management System then updates the status of the request accordingly, marking it as rejected.

![Credit Card Request Version 1](../Diagrams/CreditCardRequest-FlowDiagramVersion1.png)

---
## Following Services Needed to be built


Docker images for the following Ballerina services should be built within the Common folder
>
> - CMS_CreditCardManagementSystem
> - CoreBank
> - CIB_CreditInformationBureau
> - BusinessRulesEngine
>

Follow the following instructions to build the services

### Step 1 : Create `Config.toml` files if not available inside the ***Common*** folder

Before building the Docker image, create `Config.toml` file inside ***Common*** directory with the following content as this will be the database information which the mysql container will be created with:

```
username="bank_user"
password="bank_password"
port=3306
host="mysql"
database="banking_db"
```

### Step 2 : Navigate to each service directory in the terminal

### Step 3 : Execute following command to generate the artifacts and build the image for all individual Ballerina services

> ```
>bal build --cloud=docker
>```

If you face undefined module error, pull the relevant modules

Once all the services are built follwing main options are available for doing the deployment.

- Deployment Option 1 : Local Micro Integrator Deployment
- Deployment Option 2 : Docker Deployment
- Deployment Option 3 : Running All Services in a Single Docker Image 

---

## Deployment Option 1 : Local Micro Integrator Deployment


 Add the following entry to `your system's host file`:

>
>```
>127.0.0.1       core-bank
>127.0.0.1       cms
>127.0.0.1       cib
>127.0.0.1       bre
>127.0.0.1       mysql
>```

Above entry is necessary to map the service name to the local host during the local deployment.

As mentioned ealier that when you have built the images for necessary services, you can use Docker Compose to start the containers. Follow these steps:


 - Open a terminal window.
 - Navigate to the root directory where the project's `docker-compose.yml` file is located. (presales-pocs/BankingDemos/Usecase_1_CreditCard_Request_and_approval/version_1/LocalSetup_ServicesDockered/)
 - Run the following command to start the services defined in the Docker Compose file:
> ```bash
>  docker-compose up
>  ```


This command will pull necessary images, create containers, and start the configured services.

Monitor the terminal for any logs or messages. Once you see messages indicating that the services are running, now your required external services are up and running.

Now you can run the WSO2 API Manager and MI to expose the Integration as APIs.


- Launch VS Code with the Micro Integrator extension installed and. Open CreditCardRequestAndApproval MI project (presales-pocs/BankingDemos/Usecase_1_CreditCard_Request_and_approval/version_1/Integration_Project/CreditCardRequestAndApproval)

- Uncomment the following configuration from the `deployment.toml` file of the MI Server(MI_HOME/conf/deployment.toml) to expose the Integration Service as a Managed API on API Manager:

```toml
[[service_catalog]]
apim_host = "https://localhost:9443" # change this to apim_host address of your device
enable = true
username = "admin"
password = "admin"
```

- Start the API Manager

- Click the Build and Run icon located in the top right corner of VS Code.

> If you see the following error when running the Integration Project in MI:
>
> ```text
>ERROR {ServiceCatalogUtils} - Error occurred while reading the response from service catalog java.net.ConnectException: Connection refused: connect
> ```
>
>Please update the security keystore files as follows:
>
>**Copy and Replace in API Manager**
>
>1. Go to `[MI_HOME]/repository/resources/security` and copy the following files:
>    - `client-truststore.jks`
>    - `wso2carbon.jks`
>2. Go to `[APIM_HOME]/repository/resources/security`.
>3. Replace the existing `client-truststore.jks` and `wso2carbon.jks` files in this folder with the ones you copied.
>4. Then restart the API Manager.
>

- Test the integration using postman. Use collection that can be found at file.

- Review the response and ensure it aligns with the expected results.

- Login to WSO2 API Manager Publisher portal and test the integration by creating a API using the service credit card request and approval integration.

If you have tested everything use the following command to stop the containers.

>
> ```bash
>  docker-compose down
>  ```

## Deployment Option 2 : Docker Deployment (WIP Do not try)

#### Step 1 : Launch VS Code with the Micro Integrator extension installed and [set up the workspace](https://mi.docs.wso2.com/en/latest/get-started/development-kickstart/#:~:text=After%20completing%20the%20steps%20above%2C%20follow%20the%20instructions%20below%20to%20set%20up%20the%20workspace%3A). Open CreditCardRequestAndApproval MI project (Integration Projects/Credit Card Request And Approval (Version 1)/CreditCardRequestAndApproval)

#### Step 2 : Configure the `deployment.toml` to expose the Integration Service as a Managed API on API Manager

Uncomment the following configuration from the `deployment.toml` file of the MI Server(MI_HOME/conf/deployment.toml) and change the **apim_host** to `https://api-manager:9443`:

   ```toml
   [[service_catalog]]
   apim_host = "https://api-manager:9443"
   enable = true
   username = "admin"
   password = "admin"
   ```

#### Step 3 : Build the Docker Image of the Integration Project
>
> Click on the Build button on the top right corner of the Project Overview page and select the Docker option to build the Docker image.

#### Step 4 : Run Docker Compose

> Now that you have configured your project, you can use Docker Compose to bring up the entire environment. Follow these steps:
>
> - Open a terminal window.
> - Navigate to the root directory where the project's `docker-compose.yml` file is located. (Docker Compose Files/Docker Deployment/Credit Card Request And Approval (Version 1))
> - Run the following command to start the services defined in the Docker Compose file:
>
> ```bash
>  docker-compose up
>  ```
>
>This command will pull necessary images, create containers, and start the configured services.
>
> - Monitor the terminal for any logs or messages. Once you see messages indicating that the services are running, your Dockerized environment is up and ready.

#### Step 5 : Test the integration using postman
>
> Sub step 1 :  Import Postman Collection
>
> - Open Postman.
> - Click on the "Import" button in the top left corner.
> - Select the downloaded [BankingDemo.postman_collection] file.
>- The collection will appear in your Postman workspace.

> Sub step 2 :  Run Test Requests
>
> - Open the imported collection.
> - Execute the test requests provided in the Credit Card Request And Approval (Version 1) - Docker folder to ensure that the Credit Card Request And Approval (Version 1) Integration Project is functioning correctly.
>- Review the response and ensure it aligns with the expected results.

#### Step 6 : Login to WSO2 API Manager Publisher portal and test the integration
>
> - Once logged into the publisher portal, navigate to the services part.
> - You can see the credit card request and approval integration project as a service. Create an API of that service.
> - Deploy the service.  
> - Test the service.
> - Publish the API to the developer portal.

If you have tested everything use the following command to stop the containers.
>
> ```bash
>  docker-compose down
>  ```

***

## Deployment Option 3 : Running All Services in a Single Docker Image

To simplify the deployment, you can build and run the Credit Card Request and Approval (Version 1) service in a single Docker image that encapsulates all necessary services to handle credit card request and approval workflow.

 Add the following entry to `your system's host file`:

>
>```
>127.0.0.1       core-bank
>127.0.0.1       cms
>127.0.0.1       cib
>127.0.0.1       bre
>127.0.0.1       mysql
>```

Above entry is necessary to map the service name to the local host during the local deployment.

Validate `Config.toml` file available inside the Common folder with the following content:

```toml
username="bank_user"
password="bank_password"
port=3306
host="DB_HOSTNAME"
database="banking_db"
```

Ensure the `host` field is set to `"DB_HOSTNAME"` as it will be replaced to align with the database container hostname during runtime.

Build the Docker Image of the Integration Project, for that click on the Export button on the top right corner of the Project Overview page.

To build the Docker image that includes all required services:

1. Search for all the all the arguments in the Dockerfile on below location with prefix **MODIFY_** and validate the relavant versions are
   >
   >presales-pocs/BankingDemos/Usecase_1_CreditCard_Request_and_approval/version_1/SingleDockerImage/Dockerfile
   >
2. Used compatible with the Host that deployment happen. ( Uncomment the relevant lines in the Dockerfile )
3. Navigate to the **Banking Demos** folder in the terminal.
4. Run the following command to build the Docker image:

   ```bash
   docker build --file Usecase_1_CreditCard_Request_and_approval/version_1/SingleDockerImage/Dockerfile -t credit-card-request-v1 .
   ```

#### Step 4: Run the container and test the deployment

Once the image is built, you can proceed to deploy and test it:

1. **Run the Container**  
   Use Docker to start the container:

   ```bash
   docker run --name CreditCardRequestV1 -p 9446:9446 -p 9090:9090 -p 9095:9095 -p 9091:9091 -p 9094:9094 -p 8090:8090 -p 8253:8253 -p 8254:8254 -p 8290:8290 -p 9164:9164 -p 3306:3306 -p 8246:8246 -p 8283:8283 credit-card-request-v1 
   ```

2. **Test with Postman**  
   - Import the **BankingDemo.postman_collection** into Postman.
   - Execute test requests from the `Credit Card Request And Approval (Version 1) - Local MI` folder to verify the integrated project’s responses.

3. **Accessing the Service in API Manager**
   - Log in to the **WSO2 API Manager Publisher Portal**. Use `https://localhost:9446/publisher` to log into the publisher portal.

   *(Note: Port 9446 is used to expose the API Manager to avoid conflicts with other services.)*

   - Go to **Services**, locate the CreditCardRequestAndApprovalAPI, create an API from this, and deploy it. Later the API can be tested through API Manager.


# Use Case 1 (Version 2) - Credit Card Request And Approval with workflow engine

### Overview

This use case demonstrates the implementation of a Credit Card Request process and the Approval process on the Credit Card Applications.

When a user submits a credit card request, the system initiates a validation check with the Core Banking System to verify the accuracy of the provided user details. In the event of invalid information, the system prompts the user to complete the registration process.

Upon successful validation, the Credit Card Management System (CMS) generates a unique application ID for the request and stores it in a file marked with an "in approval" status.Subsequently, a Springboot Activity workflow engine is initiated specifically for that application ID. The Credit Information Bureau (CIB) then provides the user's credit score details, followed by the Core Banking System supplying additional credit score information.

Then, the Business Rules Engine assesses the user's credit score and credit rating to determine the approval status of the request. If the request meets the approval criteria, the system responds with comprehensive request details, including the approved credit limit. Concurrently, the Credit Card Management System updates the request status to reflect approval.

In cases where the Business Rules Engine rejects the request due to an insufficient credit rating, the response includes the reason for the rejection. The Credit Card Management System then updates the status of the request accordingly, marking it as rejected. Simultaneously, the workflow engine reflects the application's current position in the process.

![Credit Card Request Version 2 ](../Diagrams/CreditCardRequest-FlowDiagramVersion2.png)

### Example Requests and Responses of the services

- Core Banking System - User Information request \
[https://github.com/orgs/wso2-enterprise/projects/262/views/1?pane=issue&itemId=43031199]

- Credit Card Management System (CMS) - Credit Card application request \
[https://github.com/orgs/wso2-enterprise/projects/262/views/1?pane=issue&itemId=40983843]

- Credit Information Bureau (CIB) - Credit score request \
[https://github.com/orgs/wso2-enterprise/projects/262/views/1?pane=issue&itemId=41107160]

- Core Banking System - Credit rating request \
[https://github.com/orgs/wso2-enterprise/projects/262/views/1?pane=issue&itemId=43031199]

- Business Rules Engine - Credit score and rating validation request \
[https://github.com/orgs/wso2-enterprise/projects/262/views/1?pane=issue&itemId=43165671]

---
## Following Services Needed to be built


Docker images for the following Ballerina services should be built within the Common folder
>
> - CMS Credit Card Request Application Service (CMS)
> - Core Bank Service (CoreBank)
> - CIB Credit Score Request Service (CIB)
> - Business Rules Engine credit validation service (BusinessRulesEngine)
> - Workflow engine (CreditCardRequestStatusWorkFlowEngine)

### Step 1 : Create `Config.toml` files if not available inside the ***Common*** folder

Before building the Docker image, create `Config.toml` file inside ***Common*** directory with the following content as this will be the database information which the mysql container will be created with:

```
username="bank_user"
password="bank_password"
port=3306
host="mysql"
database="banking_db"
```

For Workflow Engine(CreditCardRequestStatusWorkFlowEngine):
>
> - Open the application.properties file(`Common\CreditCardRequestStatusWorkFlowEngine\src\main\resources\application.properties`)

> - Ensure following content is available in the appication.properties file
>
```properties
spring.datasource.url=jdbc:mysql://mysql:3306/banking_db
spring.datasource.username=bank_user
spring.datasource.password=bank_password
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
```

### Step 2 : Navigate to each service directory in the terminal except for Workflow engine

### Step 3 : Execute following command to generate the artifacts and build the image for all individual Ballerina services

> ```
>bal build --cloud=docker
>```

If you face undefined module error, pull the relevant modules

> - For Workflow engine (CreditCardRequestStatusWorkFlowEngine):
>
> 1) Navigate to the Common directory
> 2) Build the docker image using the following command because this is a Spring boot Activity workflow engine.
>
>```
>docker build -t workflow-engine -f CreditCardRequestStatusWorkFlowEngine/Dockerfile .
>```

Once all the services are built follwing main options are available for doing the deployment.

- Deployment Option 1 : Local Micro Integrator Deployment
- Deployment Option 2 : Docker Deployment
- Deployment Option 3 : Running All Services in a Single Docker Image 

---

## Deployment Option 1 : Local Micro Integrator Deployment


Add the following entry to `your system's host file`:

>
>```plaintext
>127.0.0.1       core-bank
>127.0.0.1       cms
>127.0.0.1       cib
>127.0.0.1       bre
>127.0.0.1       workflow-engine
>```
>

Above entry is necessary to map the service name to the local host during the local deployment.

As mentioned ealier that when you have built the images for necessary services, you can use Docker Compose to start the containers. Follow these steps:


 - Open a terminal window.
 - Navigate to the root directory where the project's `docker-compose.yml` file is located. (presales-pocs/BankingDemos/Usecase_1_CreditCard_Request_and_approval/version_2/LocalSetup_ServicesDockered/)
 - Run the following command to start the services defined in the Docker Compose file:
> ```bash
>  docker-compose up
>  ```

This command will pull necessary images, create containers, and start the configured services.

Monitor the terminal for any logs or messages. Once you see messages indicating that the services are running, now your required external services are up and running.

Now you can run the WSO2 API Manager and MI to expose the Integration as APIs.

- Launch VS Code with the Micro Integrator extension installed and. Open CreditCardRequest MI project (presales-pocs\BankingDemos\Usecase_1_CreditCard_Request_and_approval\version_2\Integration_Project\CreditCardRequest)

- Uncomment the following configuration from the `deployment.toml` file of the MI Server(MI_HOME/conf/deployment.toml) to expose the Integration Service as a Managed API on API Manager:

```toml
[[service_catalog]]
apim_host = "https://localhost:9443" # change this to apim_host address of your device
enable = true
username = "admin"
password = "admin"
```

- Start the API Manager

- Click the Build and Run icon located in the top right corner of VS Code.

> If you see the following error when running the Integration Project in MI:
>
> ```text
>ERROR {ServiceCatalogUtils} - Error occurred while reading the response from service catalog java.net.ConnectException: Connection refused: connect
> ```
>
>Please update the security keystore files as follows:
>
>**Copy and Replace in API Manager**
>
>1. Go to `[MI_HOME]/repository/resources/security` and copy the following files:
>    - `client-truststore.jks`
>    - `wso2carbon.jks`
>2. Go to `[APIM_HOME]/repository/resources/security`.
>3. Replace the existing `client-truststore.jks` and `wso2carbon.jks` files in this folder with the ones you copied.
>4. Then restart the API Manager.
>

- Test the integration using postman. Use collection that can be found at file.

- Review the response and ensure it aligns with the expected results.

- Login to WSO2 API Manager Publisher portal and test the integration by creating a API using the service credit card request and approval integration.

If you have tested everything use the following command to stop the containers.

>
> ```bash
>  docker-compose down
>  ```

## Deployment Option 2 : Docker Deployment (WIP Do not try)

#### Step 1 : Launch VS Code with the Micro Integrator extension installed and [set up the workspace](https://mi.docs.wso2.com/en/latest/get-started/development-kickstart/#:~:text=After%20completing%20the%20steps%20above%2C%20follow%20the%20instructions%20below%20to%20set%20up%20the%20workspace%3A). Open CreditCardRequest MI project (Integration Projects/Credit Card Request And Approval with Work flow engine (Version 2)/CreditCardRequest)

#### Step 2 : Configure the `deployment.toml` to expose the Integration Service as a Managed API on API Manager

Uncomment the following configuration from the `deployment.toml` file of the MI Server(MI_HOME/conf/deployment.toml) and change the **apim_host** to `https://api-manager:9443`:

   ```toml
   [[service_catalog]]
   apim_host = "https://api-manager:9443"
   enable = true
   username = "admin"
   password = "admin"
   ```

#### Step 3 : Build the Docker Image of the Integration Project
>
> Click on the Build button on the top right corner of the Project Overview page and select the Docker option to build the Docker image.

#### Step 4 : Run Docker Compose

> Now that you have configured your project, you can use Docker Compose to bring up the entire environment. Follow these steps:
>
> - Open a terminal window.
> - Navigate to the root directory where the project's `docker-compose.yml` file is located. (Docker Compose Files/Docker Deployment/Credit Card Request And Approval with Work flow engine (Version 2))
> - Run the following command to start the services defined in the Docker Compose file:
>
> ```bash
>  docker-compose up
>  ```
>
>This command will pull necessary images, create containers, and start the configured services.
>
> - Monitor the terminal for any logs or messages. Once you see messages indicating that the services are running, your Dockerized environment is up and ready.

#### Step 5 : Test the integration using postman
>
> Sub step 1 :  Import Postman Collection
>
> - Open Postman.
> - Click on the "Import" button in the top left corner.
> - Select the downloaded [BankingDemo.postman_collection] file.
>- The collection will appear in your Postman workspace.

> Sub step 2 :  Run Test Requests
>
> - Open the imported collection.
> - Execute the test requests provided in the Credit Card Request And Approval (Version 2) - Docker folder to ensure that the Credit Card Request And Approval (Version 2) Integration Project is functioning correctly.
>- Review the response and ensure it aligns with the expected results.

#### Step 6 : Login to WSO2 API Manager Publisher portal and test the integration
>
> - Once logged into the publisher portal, navigate to the services part.
> - You can see the credit card request integration project as a service. Create an API of that service.
> - Deploy the service.  
> - Test the service.
> - Publish the API to the developer portal.

 To check the status of the application in between the credit card request and approval process, you can deploy the credit card status tracking integration artifact in a local Micro Integrator instance. In order to do that, you can follow the guide provided in
 [Use Case 3 - Credit Card Status Tracking](#use-case-3---credit-card-status-tracking)

If you have tested everything use the following command to stop the containers.
>
> ```bash
>  docker-compose down
>  ```

***

## Deployment Option 3 : Running All Services in a Single Docker Image

To simplify the deployment, you can build and run the Credit Card Request and Approval (Version 2) service in a single Docker image that encapsulates all necessary services to handle credit card request and approval workflow.


Add the following entry to `your system's host file`:

>
>```plaintext
>127.0.0.1       core-bank
>127.0.0.1       cms
>127.0.0.1       cib
>127.0.0.1       bre
>127.0.0.1       workflow-engine
>```
>

Above entry is necessary to map the service name to the local host during the local deployment.

Validate `Config.toml` file available inside the Common folder with the following content:

```toml
username="bank_user"
password="bank_password"
port=3306
host="DB_HOSTNAME"
database="banking_db"
```

Ensure the `host` field is set to `"DB_HOSTNAME"` as it will be replaced to align with the database container hostname during runtime.

For Workflow Engine(CreditCardRequestStatusWorkFlowEngine):
>
> - Open the application.properties file(`Common\CreditCardRequestStatusWorkFlowEngine\src\main\resources\application.properties`)
> - Ensure following content is available in the appication.properties file
>
```properties
spring.datasource.url=jdbc:mysql://DB_HOSTNAME:3306/banking_db
spring.datasource.username=bank_user
spring.datasource.password=bank_password
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
```

Build the Docker Image of the Integration Project, for that click on the Export button on the top right corner of the Project Overview page.

To build the Docker image that includes all required services:

1. Search for all the all the arguments in the Dockerfile on below location with prefix **MODIFY_** and validate the relavant versions are
   >
   >presales-pocs/BankingDemos/Usecase_1_CreditCard_Request_and_approval/version_2/SingleDockerImage/Dockerfile
   >
2. Used compatible with the Host that deployment happen. ( Uncomment the relevant lines in the Dockerfile )
3. Navigate to the **Banking Demos** folder in the terminal.
4. Run the following command to build the Docker image:

   ```bash
   docker build --file Usecase_1_CreditCard_Request_and_approval/version_2/SingleDockerImage/Dockerfile -t credit-card-request-v2 .
   ```

#### Step 4: Run the container and test the deployment

Once the image is built, you can proceed to deploy and test it:

1. **Run the Container**  
   Use Docker to start the container:

   ```bash
   docker run --name CreditCardRequestV2 -p 9446:9446 -p 9090:9090 -p 9095:9095 -p 9091:9091 -p 9094:9094 -p 8090:8090 -p 8253:8253 -p 8254:8254 -p 8290:8290 -p 9164:9164 -p 3306:3306 -p 8246:8246 -p 8283:8283 credit-card-request-v2 
   ```

2. **Test with Postman**  
   - Import the **BankingDemo.postman_collection** into Postman.
   - Execute test requests from the `Credit Card Request And Approval (Version 2) - Local MI` folder to verify the integrated project’s responses.

3. **Accessing the Service in API Manager**
   - Log in to the **WSO2 API Manager Publisher Portal**. Use `https://localhost:9446/publisher` to log into the publisher portal.

   *(Note: Port 9446 is used to expose the API Manager to avoid conflicts with other services.)*

   - Go to **Services**, locate the credit card request service, create an API, and deploy it.
