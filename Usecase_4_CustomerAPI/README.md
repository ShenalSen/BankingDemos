# Use Case 4 - Customer API

## Overview

This use case demonstrates the implementation of a basic Customer Management API. The API facilitates managing customer information with CRUD operations (Create, Read, Update, and Delete) in a structured and secure manner. 

When a user submits a request through the API Manager (APIM), the request is validated and processed by the Customer API, which interacts with a MySQL database to store or retrieve customer details. The service ensures data consistency and validation at each stage.

- **Create Operation**: When a new customer is added, the system validates the provided details and generates a unique Customer ID, which is then stored in the MYSQL database.
  
- **Read Operation**: When querying customer details, the system retrieves the information from the database based on the provided Customer ID.

- **Update Operation**: When updating customer details, the system validates the new data and updates the record in the database if the Customer ID exists.

- **Delete Operation**: When deleting a customer, the system ensures the Customer ID is valid and deletes the corresponding record from the database.

This service is exposed through the API Manager, ensuring that all external interactions are managed and controlled by a gateway, which provides additional layers of security, rate-limiting, and analytics.

**Features:**
- Secure Customer Data Management
- Validation of Customer Requests
- MySQL Database Integration for Data Storage
- Managed API Exposure via API Manager
- Comprehensive Error Handling and Response Management

![Customer API Diagram](https://github.com/user-attachments/assets/42bb93e1-2f3c-4765-8b44-e866c149243c)

## Following Services Needed to be built

Docker images for the following Ballerina services should be built within the Common folder
> - CRM Service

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

- Deployment Option 1 : Local Deployment
- Deployment Option 2 : Running All Services in a Single Docker Image 

---

## Deployment Option 1 : Local Deployment

- Add the following entry to `your system's host file`:
>```plaintext
>127.0.0.1       crm
>```

This entry is necessary to map the service name to the local host during the local deployment.

Now that you have built the images for necessary services, you can use Docker Compose to start the containers. Follow these steps:

> - Open a terminal window.
> - Navigate to the root directory where the project's `docker-compose.yml` file is located. (presales-pocs/BankingDemos/Usecase_4_CustomerAPI/LocalSetup_ServicesDockered)
> - Run the following command to start the services defined in the Docker Compose file:
>  ```bash
>   docker-compose up
>  

This command will pull necessary images, create containers, and start the configured services.

Monitor the terminal for any logs or messages. Once you see messages indicating that the services are running, your services are up and running.

At this point you can run the API Manager and to test the integrations, if needed to be tested with API Manager aswel.
>
>#### Deploying and Running the API in WSO2 API Manager<a name="deploying-and-running-the-api-in-wso2-api-manager"></a>
> Once the API is running either locally or in Docker, you can deploy it to the WSO2 API Manager.
>
>1. **Login to WSO2 API Publisher**:
>
>   - URL: `https://localhost:9443/publisher`
>   - Username: `admin`
>   - Password: `admin`
>
>2. **Create and Publish the API**:
>   - Click on "Create API" and select "Import Open API."
>   - Import the provided swagger definition (`Usecase_4_CustomerAPI/API_Definitions/swagger.yaml`).
>   - Use the appropriate backend URL based on your environment: - `http://localhost:9092/crm/`
>
>

- Test the integration using postman. Use collection that can be found at file.

- Review the response and ensure it aligns with the expected results.

If you have tested everything use the following command to stop the containers.

>
> ```bash
>  docker-compose down
>  ```


## Deployment Option 2 : Running All Services in a Single Docker Image

To simplify the deployment, you can build and run the CustomerAPI service in a single Docker image that encapsulates all necessary services to handle customer management workflow.

Add the following entry to `your system's host file`:
>```plaintext
>127.0.0.1       crm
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

To build the Docker image that includes all required services:

1. Search for all the all the arguments in the Dockerfile on below location with prefix **MODIFY_** and validate the relavant versions are
   >
   >presales-pocs/BankingDemos/Usecase_4_CustomerAPI/SingleDockerImage/Dockerfile
   >
2. Used compatible with the Host that deployment happen. ( Uncomment the relevant lines in the Dockerfile )
3. Navigate to the **Banking Demos** folder in the terminal.
4. Run the following command to build the Docker image:

   ```bash
   docker build --file Usecase_4_CustomerAPI/SingleDockerImage/Dockerfile -t customerapi . 
   ```
#### Run the container and test the deployment

1. **Run the Container**  
   Use Docker to start the container:
   
   ```bash
   docker run --name CustomerAPI -p 3306:3306 -p 9092:9092  -p 8246:8246 -p 8283:8283 -p 9446:9446 customerapi
   ```
2. **Test with Postman**  
   - Import the **BankingDemo.postman_collection** into Postman.
   - Execute test requests from the `Customer API - Local` folder to verify the integrated project’s responses.

3. **Accessing the Service in API Manager**
   - Log in to the **WSO2 API Manager Publisher Portal**. Use `https://localhost:9446/publisher` to log into the publisher portal.

   *(Note: Port 9446 is used to expose the API Manager to avoid conflicts with other services.)*

   - Create a new API using the **CustomerAPI** service. Refer to [Deploying and Running the API in WSO2 API Manager](#deploying-and-running-the-api-in-wso2-api-manager).

   - Test the API using the **WSO2 API Manager**. Use the **API Console** to send requests to the CustomerAPI service and verify the responses.
   
