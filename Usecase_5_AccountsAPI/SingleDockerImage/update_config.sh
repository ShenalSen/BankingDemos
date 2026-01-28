#!/bin/bash

# Retrieve container hostname
HOSTNAME=$(hostname)

echo "Updating Config.toml with DB host: $HOSTNAME"
# Replace placeholder in Common Config.toml
sed -i "s/DB_HOSTNAME/$HOSTNAME/" /home/wso2/Common/DigitalWallet/Config.toml

