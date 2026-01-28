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

# Start Digital Wallet service
echo "Starting Digital Wallet Service..."
cd /home/wso2/Common/DigitalWallet/
chmod +x docker-gs-ping 
./docker-gs-ping &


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

tail -f "$APIM_LOG_FILE"