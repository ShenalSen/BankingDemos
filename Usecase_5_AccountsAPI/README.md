# Use Case 5 - Accounts API

## Overview

This use case demonstrates the implementation of a Accounts Management API. The API supports managing various types of accounts, enabling users to perform key financial operations, including creating accounts, retrieving account details, updating account types or statuses, and facilitating transactions such as deposits, withdrawals, and fund transfers.

When a user submits a request through the API Manager (APIM), the request is validated and processed by the Accounts API, which interacts with a MySQL database to store or retrieve account details. The API ensures data accuracy, consistency, and validation throughout the process.

- **Create Account**: Users can create new accounts by specifying the account type, currency, and customer ID. The system generates a unique account number and stores the details in the MySQL database.

- **Retrieve Account Details**: Users can query account information using the account number, and the API returns the relevant details such as account type, balance, and creation date.

- **Update Account**: Users can update account information, such as changing the account type or disabling an account. The system ensures only valid updates are applied to the records.

- **Financial Transactions**: The API supports essential operations like deposits, withdrawals, and fund transfers between accounts, providing smooth and secure financial transactions.

This service is exposed through the API Manager to ensure secure access, enforce rate limits, and provide analytics, ensuring reliability and performance.

**Features:**

- Secure and Scalable Account Management
- Validation of Account Information and Transactions
- MySQL Database Integration for Storage
- API Manager for Secure Access and Rate Limiting
- Comprehensive Error Handling and Transaction Management

![AccountsAPI_Usecase_Diagram](https://github.com/user-attachments/assets/50ec5f4b-48d9-47e7-97cc-05b104aed847)

## Following Services Needed to be built

Docker images for the following services should be built within the Common folder
> - DigitalWallet

### Step 1 : Create `Config.toml` files if not available inside the ***Common*** folder

Before building the Docker image, create `Config.toml` file inside ***Common*** directory with the following content as this will be the database information which the mysql container will be created with:

```
username="bank_user"
password="bank_password"
port=3306
host="mysql"
database="banking_db"
```

### Step 2 : Build the Docker image for the service

> - For DigitalWallet:
>
> 1) Navigate to the Common directory
> 2) Build the docker image using the following command because this is a GOLANG service
>
>```
>docker build -t digital-wallet -f DigitalWallet/Dockerfile . 
>```

Once all the services are built follwing main options are available for doing the deployment.

- Deployment Option 1 : Local Deployment
- Deployment Option 2 : Running All Services in a Single Docker Image 

---

## Deployment Option 1 : Local Deployment

- Add the following entry to `your system's host file`:
>```plaintext
>127.0.0.1       digital-wallet
>```

This entry is necessary to map the service name to the local host during the local deployment.

Now that you have built the images for necessary services, you can use Docker Compose to start the containers. Follow these steps:

> - Open a terminal window.
> - Navigate to the root directory where the project's `docker-compose.yml` file is located. (presales-pocs/BankingDemos/Usecase_5_AccountsAPI/LocalSetup_ServicesDockered)
> - Run the following command to start the services defined in the Docker Compose file:
>  ```bash
>   docker-compose up
>   ```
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
>   - Import the provided swagger definition (`Usecase_5_AccountsAPI/API_Definitions/swagger.yaml`).
>   - Use the appropriate backend URL based on your environment: - `http://localhost:9093/`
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

To simplify the deployment, you can build and run the AccountsAPI service in a single Docker image that encapsulates all necessary services to handle customer management workflow.


Add the following entry to `your system's host file`:
>```plaintext
>127.0.0.1       digital-wallet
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
   >presales-pocs/BankingDemos/Usecase_5_AccountsAPI/SingleDockerImage/Dockerfile
   >
2.  used compatible with the Host that deployment happen.
3. Navigate to the **Banking Demos** folder in the terminal.
4. Run the following command to build the Docker image:

   ```bash
   docker build --file Usecase_5_AccountsAPI\SingleDockerImage\Dockerfile -t accountapi . 
   ```
#### Run the container and test the deployment

1. **Run the Container**  
   Use Docker to start the container:
   
   ```bash
   docker run --name AccountAPI -p 3306:3306 -p 9093:9093  -p 8246:8246 -p 8283:8283 -p 9446:9446 accountapi
   ```
2. **Test with Postman**  
   - Import the **BankingDemo.postman_collection** into Postman.
   - Execute test requests from the `Account API` folder to verify the integrated project’s responses.

3. **Accessing the Service in API Manager**
   - Log in to the **WSO2 API Manager Publisher Portal**. Use `https://localhost:9446/publisher` to log into the publisher portal.

   *(Note: Port 9446 is used to expose the API Manager to avoid conflicts with other services.)*

   - Create a new API using the **AccountAPI** service. Refer to [Deploying and Running the API in WSO2 API Manager](#deploying-and-running-the-api-in-wso2-api-manager).

   - Test the API using the **WSO2 API Manager**. Use the **API Console** to send requests to the AccountAPI service and verify the responses.
   


















