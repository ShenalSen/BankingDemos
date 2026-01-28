# Use Case 2 - Credit Card Payment

## Overview

This use case demonstrates the implementation of a Credit Card payment process.

When a user initiates a payment request, the system first consults the Fraud Risk Management (FRM) System to check for any potential fraudulent activity associated with the merchant ID. If fraud is detected, the transaction is promptly declined, accompanied by the reason provided in the response. However, if no fraudulent activity is found, the process continues.

The next step involves the Core Banking System, which authorizes the credit card payment. If the credit card holds a sufficient balance for the payment, the transaction is successfully completed. Subsequently, an email notification is sent to the online banking system, along with a response containing the success message and detailed transaction information.

In cases where the credit card lacks the necessary funds or encounters issues during authorization, the Core Banking System declines the transaction. This prompts an email notification to be sent not only to the online banking system but also to the customer's associated email address. The response includes a clear explanation for the transaction failure.

![Credit Card Payment](../Diagrams/CreditCardPayment-FlowDiagram.png)

### Example Requests and Responses of the services

- the Fraud Risk Management System (FRM) - Fraud details request \
[https://github.com/orgs/wso2-enterprise/projects/262/views/1?pane=issue&itemId=44232119]

- Core Banking System - Credit card payment authorization request \
[https://github.com/orgs/wso2-enterprise/projects/262/views/1?pane=issue&itemId=44401803]


## Following Services Needed to be built

Docker images for the following Ballerina services should be built within the Common folder
> - FRM_FraudRiskManagementService
> - CoreBank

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


- Add the following entry to `your system's host file`:
>```plaintext
>127.0.0.1       core-bank
>127.0.0.1       frm
>```

This entry is necessary to map the service name to the local host during the local deployment.

Now that you have built the images for necessary services, you can use Docker Compose to start the containers. Follow these steps:

> - Open a terminal window.
> - Navigate to the root directory where the project's `docker-compose.yml` file is located. (presales-pocs/BankingDemos/Usecase_2_CreditCard_Payment/LocalSetup_ServicesDockered)
> - Run the following command to start the services defined in the Docker Compose file:
>  ```bash
>   docker-compose up
>  ```

This command will pull necessary images, create containers, and start the configured services.

Monitor the terminal for any logs or messages. Once you see messages indicating that the services are running, your services are up and running.

At this point you can run the API Manager and to test the integrations, if needed to be tested with API Manager aswel.

Launch VS Code with the Micro Integrator extension installed and open CreditCardPayment MI project (presales-pocs/BankingDemos/Usecase_2_CreditCard_Payment/Integration_Project/CreditCardPayment)

<!-- Add Email Connector module to the project.
> - Open the resource view of the integration project
> - Click on the + icon and select connectors on the palette that comes up on the right side. 
> - Search for the email connector and select on any operation of the connector to download the connector to the workspace. -->

Configure the Email Connector
- Sub step 1 : 
> Navigate to CreditCardPayment\src\main\wso2mi\artifacts\local-entries\smtpconnection.xml

-  Sub step 2 : 

Option 1: Use email account with an app password

> Create a new app password in your email account and replace the username with your email address and password with the created app password.

Option 2: Use an email sandbox. 
> Replace the username, password and host with your sandbox credentials.

Build and run the artifacts.
> - Sub step 1 : Uncomment the following configuration from the `deployment.toml` file of the MI Server(MI_HOME/conf/deployment.toml) to expose the Integration Service as a Managed API on API Manager:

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

#### Step 1 : Launch VS Code with the Micro Integrator extension installed and [set up the workspace](https://mi.docs.wso2.com/en/latest/get-started/development-kickstart/#:~:text=After%20completing%20the%20steps%20above%2C%20follow%20the%20instructions%20below%20to%20set%20up%20the%20workspace%3A). Open CreditCardPayment MI project (Integration Projects/Credit Card Payment/CreditCardPayment)

#### Step 2 - Add Email Connector module to the project.
> - Open the resource view of the integration project
> - Click on the + icon and select connectors on the pallet that comes up on the right side. 
> - Search for the email connector and select on any operation of the connector to download the connector to the workspace.

#### Step 3 - Configure the Email Connector
- Sub step 1 : 
> Navigate to CreditCardPayment\src\main\wso2mi\artifacts\local-entries\smtpconnection.xml

-  Sub step 2 : 

Option 1: Use email account with an app password

> Create a new app password in your email account and replace the username with your email address and password with the created app password.

Option 2: Use an email sandbox. 
> Replace the username, password and host with your sandbox credentials.

#### Step 4 : Configure the `deployment.toml` to expose the Integration Service as a Managed API on API Manager.
Uncomment the following configuration from the `deployment.toml` file of the MI Server(MI_HOME/conf/deployment.toml) and change the **apim_host** to `https://api-manager:9443`:

   ```toml
   [[service_catalog]]
   apim_host = "https://api-manager:9443"
   enable = true
   username = "admin"
   password = "admin"
   ```

#### Step 5 : Build the Docker Image of the Integration Project
> Click on the Build button on the top right corner of the Project Overview page and select the Docker option to build the Docker image.

#### Step 6 : Run Docker Compose

> Now that you have configured your project, you can use Docker Compose to bring up the entire environment. Follow these steps:
> - Open a terminal window.
> - Navigate to the root directory where the project's `docker-compose.yml` file is located. (Docker Compose Files/Docker Deployment/Credit Card Payment)
> - Run the following command to start the services defined in the Docker Compose file:
>  ```bash
>   docker-compose up
>  ```
>This command will pull necessary images, create containers, and start the configured services.
> - Monitor the terminal for any logs or messages. Once you see messages indicating that the services are running, your Dockerized environment is up and ready.

#### Step 7 : Test the integration using postman.
>  Sub step 1 :  Import Postman Collection
> - Open Postman.
> - Click on the "Import" button in the top left corner.
> - Select the downloaded [BankingDemo.postman_collection] file.
>- The collection will appear in your Postman workspace.

>  Sub step 2 :  Run Test Requests
>  - Open the imported collection.
> - Execute the test requests provided in the Credit Card Payment - Docker folder to ensure that the Credit Card Payment Project is functioning correctly.
>- Review the response and ensure it aligns with the expected results.

#### Step 8 : Login to WSO2 API Manager Publisher portal and test the integration.
> - Once logged into the publisher portal, navigate to the services part.
> - You can see the credit card payment integration project as a service. Create an API of that service.
> - Deploy the service.  
> - Test the service.
> - Publish the API to the developer portal.

If you have tested everything use the following command to stop the containers.
>  ```bash
>   docker-compose down
>  ```

***

## Deployment Option 3 : Running All Services in a Single Docker Image

To simplify the deployment, you can build and run the Credit Card Payment service in a single Docker image that encapsulates all necessary services to handle credit card request and approval workflow.

- Add the following entry to `your system's host file`:
>```plaintext
>127.0.0.1       core-bank
>127.0.0.1       frm
>```

This entry is necessary to map the service name to the local host during the local deployment.

Validate `Config.toml` file available inside the Common folder with the following content:

```toml
username="bank_user"
password="bank_password"
port=3306
host="DB_HOSTNAME"
database="banking_db"
```

Ensure the `host` field is set to `"DB_HOSTNAME"` as it will be replaced to align with the database container hostname during runtime.

#### Add Email Connector module to the project.

Configure the Email Connector
- Sub step 1 : 
> Navigate to Usecase_2_CreditCard_Payment/Integration_Project/CreditCardPayment/src/main/wso2mi/artifacts/local-entries/smtpconnection.xml

-  Sub step 2 : 

Option 1: Use email account with an app password

> Create a new app password in your email account and replace the username with your email address and password with the created app password.

Option 2: Use an email sandbox. 
> Replace the username, password and host with your sandbox credentials.

Build the Docker Image of the Integration Project, for that click on the Export button on the top right corner of the Project Overview page.

To build the Docker image that includes all required services:

1. Search for all the all the arguments in the Dockerfile on below location with prefix **MODIFY_** and validate the relavant versions are
   >
   >presales-pocs/BankingDemos/Usecase_2_CreditCard_Payment/SingleDockerImage/Dockerfile
   >
2. Used compatible with the Host that deployment happen. ( Uncomment the relevant lines in the Dockerfile )
3. Navigate to the **Banking Demos** folder in the terminal.
4. Run the following command to build the Docker image:

   ```bash
   docker build --file Usecase_2_CreditCard_Payment/SingleDockerImage/Dockerfile -t credit-card-payment . 
   ```

#### Step 4: Run the container and test the deployment
Once the image is built, you can proceed to deploy and test it:

1. **Run the Container**  
   Use Docker to start the container:
   
   ```bash
   docker run --name CreditCardPayment -p 9446:9446 -p 9095:9095 -p 9096:9096 -p 8090:8090 -p 8253:8253 -p 8254:8254 -p 8290:8290 -p 9164:9164 -p 3306:3306 -p 8246:8246 -p 8283:8283 -p 1025:1025 -p 8025:8025 credit-card-payment 
   ```

2. **Test with Postman**  
   - Import the **BankingDemo.postman_collection** into Postman.
   - Execute test requests from the `Credit Card Payment - Local MI` folder to verify the integrated project’s responses.

3. **Accessing the Service in API Manager**
   - Log in to the **WSO2 API Manager Publisher Portal**. Use `https://localhost:9446/publisher` to log into the publisher portal.

   *(Note: Port 9446 is used to expose the API Manager to avoid conflicts with other services.)*

   - Go to **Services**, locate the CreditCardRequestAndApprovalAPI, create an API from this, and deploy it. Later the API can be tested through API Manager.


