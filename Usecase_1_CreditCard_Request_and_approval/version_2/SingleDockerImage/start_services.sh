#!/bin/bash

# Start MySQL database
echo "Starting MySQL Service..."
service mysql start

# Wait for MySQL to be ready
until mysqladmin ping --silent; do
    echo "Waiting for MySQL to start..."
    sleep 2
done
echo "MySQL is up and running."

# Start all Ballerina services
echo "Starting CMS Service..."
cd /home/wso2/Common/CMS/
java -jar /home/wso2/Common/CMS/target/bin/CMS.jar &

echo "Starting CoreBank Service..."
cd /home/wso2/Common/CoreBank/
java -jar /home/wso2/Common/CoreBank/target/bin/CoreBank.jar &

echo "Starting CIB Service..."
cd /home/wso2/Common/CIB/
java -jar /home/wso2/Common/CIB/target/bin/CIB.jar &

echo "Starting Business Rules Engine Service..."
cd /home/wso2/Common/BusinessRulesEngine/
java -jar /home/wso2/Common/BusinessRulesEngine/target/bin/BusinessRulesEngine.jar &

echo "Starting Workflow Engine Service..."
cd /home/wso2/Common/WorkflowEngine/
java -jar /home/wso2/Common/WorkflowEngine/target/creditCard-request.jar --spring.config.location=/home/wso2/Common/WorkflowEngine/src/main/resources/application.properties &

# Define the log file location
APIM_LOG_FILE="/home/wso2carbon/wso2am/repository/logs/wso2carbon.log"
#touch "$APIM_LOG_FILE"
# Set permissions for the log file
chmod 777 "$APIM_LOG_FILE"

# Start WSO2 API Manager
echo "Starting WSO2 API Manager..."
/home/wso2carbon/wso2am/bin/api-manager.sh &

# Wait for the API Manager to fully start by checking the log file for a specific message
echo "Waiting for WSO2 API Manager to start..."
while ! grep -q "Mgt Console URL" "$APIM_LOG_FILE"; do
    sleep 5
done

echo "WSO2 API Manager has started."

# Now start the Micro Integrator
echo "Starting Micro Integrator..."
/home/wso2carbon/wso2mi/bin/micro-integrator.sh


