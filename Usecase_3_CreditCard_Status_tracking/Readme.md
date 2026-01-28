# Use Case 3 - Credit Card Status Tracking

## Overview

This use case demonstrates the implementation of a Credit Card registration Status tracking.

To inquire about the status of a credit card application, users enter the application ID. The system begins by checking the status in the Credit Card Management System (CMS). If the provided application ID is invalid, the system responds with a message indicating "Invalid application ID."

On the other hand, if the application ID is valid, the system proceeds to retrieve the application status from the CMS. Following this, it checks the status in the workflow engine to get the status of it. As the final result, it will aggregate both statuses and provide the response.

![Credit Card Status Tracking](../Diagrams/CreditCardStatusTracking-FlowDiagram.png)

### Example Requests and Responses of the services

- Credit Card Management System (CMS) - Credit Card status request \
[https://github.com/orgs/wso2-enterprise/projects/262/views/1?pane=issue&itemId=40983843]


## Following Services Needed to be built

Docker images for the following Ballerina services should be built within the Common folder
> - CMS Get Status Service (CMS)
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

> ```cmd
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

>```plaintext
>127.0.0.1       cms
>127.0.0.1       workflow-engine
>```

Above entry is necessary to map the service name to the local host during the local deployment.

As mentioned ealier that when you have built the images for necessary services, you can use Docker Compose to start the containers. Follow these steps:


 - Open a terminal window.
 - Navigate to the root directory where the project's `docker-compose.yml` file is located. (presales-pocs/BankingDemos/Usecase_3_CreditCard_Status_tracking/LocalSetup_ServicesDockered/)
 - Run the following command to start the services defined in the Docker Compose file:
> ```bash
>  docker-compose up
>  ```

This command will pull necessary images, create containers, and start the configured services.

Monitor the terminal for any logs or messages. Once you see messages indicating that the services are running, now your required external services are up and running.Now you can run the WSO2 API Manager and MI to expose the Integration as APIs.

- Launch VS Code with the Micro Integrator extension installed and. Open CreditCardStatusTracking MI project (BankingDemos\Usecase_3_CreditCard_Status_tracking\Integration_Project\CreditCardStatusTracking)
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

#### Step 1 : Launch VS Code with the Micro Integrator extension installed and [set up the workspace](https://mi.docs.wso2.com/en/latest/get-started/development-kickstart/#:~:text=After%20completing%20the%20steps%20above%2C%20follow%20the%20instructions%20below%20to%20set%20up%20the%20workspace%3A). Open the CreditCardStatusTracking MI project. (Integration Projects/Credit Card Status Tracking/CreditCardStatusTracking)

#### Step 2 : Configure the `deployment.toml` to expose the Integration Service as a Managed API on API Manager.
Uncomment the following configuration from the `deployment.toml` file of the MI Server(MI_HOME/conf/deployment.toml) and change the **apim_host** to `https://api-manager:9443`:

   ```toml
   [[service_catalog]]
   apim_host = "https://api-manager:9443"
   enable = true
   username = "admin"
   password = "admin"
   ```

#### Step 3 : Build the Docker Image of the Integration Project
> Click on the Build button on the top right corner of the Project Overview page and select the Docker option to build the Docker image.

#### Step 4 : Run Docker Compose

> Now that you have configured your project, you can use Docker Compose to bring up the entire environment. Follow these steps:
> - Open a terminal window.
> - Navigate to the root directory where the project's `docker-compose.yml` file is located. (Docker Compose Files/Credit Card Status Tracking)
> - Run the following command to start the services defined in the Docker Compose file:
>  ```bash
>   docker-compose up
>  ```
>This command will pull necessary images, create containers, and start the configured services.
> - Monitor the terminal for any logs or messages. Once you see messages indicating that the services are running, your Dockerized environment is up and ready.

#### Step 5 : Test the integration using postman.
>  Sub step 1 :  Import Postman Collection
> - Open Postman.
> - Click on the "Import" button in the top left corner.
> - Select the downloaded [BankingDemo.postman_collection] file.
>- The collection will appear in your Postman workspace.

>  Sub step 2 :  Run Test Requests
>  - Open the imported collection.
> - Execute the test requests provided in the Credit Card Status Tracking - Docker folder to ensure that the Credit Card Status Tracking Integration Project is functioning correctly.
>- Review the response and ensure it aligns with the expected results.

#### Step 6 : Login to WSO2 API Manager Publisher portal and test the integration.
> - Once logged into the publisher portal, navigate to the services part.
> - You can see the credit card status tracking integration project as a service. Create an API of that service.
> - Deploy the service.  
> - Test the service.
> - Publish the API to the developer portal.

If you have tested everything use the following command to stop the containers.
>  ```bash
>   docker-compose down
>  ```

***

## Deployment Option 3 : Running All Services in a Single Docker Image

To simplify the deployment, you can build and run the Credit Card Status Tracking service in a single Docker image that encapsulates all necessary services to handle credit card request and approval workflow.

Add the following entry to `your system's host file`:

>```plaintext
>127.0.0.1       cms
>127.0.0.1       workflow-engine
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
   >BankingDemos/Usecase_3_CreditCard_Status_tracking/SingleDockerImage/Dockerfile
   >
2. Used compatible with the Host that deployment happen. ( Uncomment the relevant lines in the Dockerfile )
3. Navigate to the **Banking Demos** folder in the terminal.
4. Run the following command to build the Docker image:

   ```bash
   docker build --file Usecase_3_CreditCard_Status_tracking/SingleDockerImage/Dockerfile -t credit-card-status-tracking .
   ```

#### Step 4: Run the container and test the deployment

Once the image is built, you can proceed to deploy and test it:

1. **Run the Container**  
   Use Docker to start the container:
   
   ```bash
   docker run --name CreditCardStatusTracking -p 9446:9446 -p 9090:9090 -p 8090:8090 -p 8253:8253 -p 8254:8254 -p 8290:8290 -p 9164:9164 -p 3306:3306 -p 8246:8246 -p 8283:8283 credit-card-status-tracking 
   ```

2. **Test with Postman**  
   - Import the **BankingDemo.postman_collection** into Postman.
   - Execute test requests from the `Credit Card Status Tracking - Local MI` folder to verify the integrated project’s responses.

3. **Accessing the Service in API Manager**
   - Log in to the **WSO2 API Manager Publisher Portal**. Use `https://localhost:9446/publisher` to log into the publisher portal. 

   *(Note: Port 9446 is used to expose the API Manager to avoid conflicts with other services.)*

   - Go to **Services**, locate the service, create an API, and deploy it.

