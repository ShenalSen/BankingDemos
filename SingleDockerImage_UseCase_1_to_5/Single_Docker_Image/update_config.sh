#!/bin/bash

# Get the container's hostname
HOSTNAME=$(hostname)

# Replace the placeholder in the Config.toml.template with the actual hostname
sed -i "s/DB_HOSTNAME/$HOSTNAME/" /home/wso2/Common/Config.toml

cp /home/wso2/Common/Config.toml /home/wso2/Common/BusinessRulesEngine/Config.toml
cp /home/wso2/Common/Config.toml /home/wso2/Common/CIB/Config.toml
cp /home/wso2/Common/Config.toml /home/wso2/Common/CMS/Config.toml
cp /home/wso2/Common/Config.toml /home/wso2/Common/CoreBank/Config.toml
cp /home/wso2/Common/Config.toml /home/wso2/Common/CRM/Config.toml
cp /home/wso2/Common/Config.toml /home/wso2/Common/FRM/Config.toml

cp /home/wso2/Common/Config.toml /home/wso2/Common/DigitalWallet/Config.toml

# For Workflow Engine's application.properties
sed -i "s/DB_HOSTNAME/$HOSTNAME/" /home/wso2/Common/WorkflowEngine/src/main/resources/application.properties
