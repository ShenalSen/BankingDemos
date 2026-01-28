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
java -jar /home/wso2/Common/CoreBank/target/bin/CoreBank.jar  &

echo "Starting CIB Service..."
cd /home/wso2/Common/CIB/
java -jar /home/wso2/Common/CIB/target/bin/CIB.jar &

echo "Starting Business Rules Engine Service..."
cd /home/wso2/Common/BusinessRulesEngine/
java -jar /home/wso2/Common/BusinessRulesEngine/target/bin/BusinessRulesEngine.jar &

echo "Starting FRM service..."
cd /home/wso2/Common/FRM/
java -jar /home/wso2/Common/FRM/target/bin/FRM.jar  &

echo "Starting CRM Service..."
cd /home/wso2/Common/CRM/
java -jar /home/wso2/Common/CRM/target/bin/CRM.jar &

# Start spring boot service
echo "Starting Workflow Engine Service..."
cd /home/wso2/Common/WorkflowEngine/
java -jar /home/wso2/Common/WorkflowEngine/target/creditCard-request.jar --spring.config.location=/home/wso2/Common/WorkflowEngine/src/main/resources/application.properties &

# Start golang service
echo "Starting Digital Wallet Service..."
cd /home/wso2/Common/DigitalWallet/
chmod +x docker-gs-ping 
./docker-gs-ping &

# Update claim configuration
echo "Updating claim configuration..."
CLAIM_CONFIG_FILE="/home/wso2carbon/wso2am/repository/conf/claim-config.xml"

NEW_CLAIM='                        <Claim>
                                <ClaimURI>role</ClaimURI> 
                                <DisplayName>User Role</DisplayName> 
                                <AttributeID>role</AttributeID> 
                                <Description>List of role names that have been assigned to the principal. This typically will 
require a mapping at the application container level to application deployment roles.</Description>
                                <DisplayOrder>60</DisplayOrder>
                                <SupportedByDefault />
                                <MappedLocalClaim>http://wso2.org/claims/role</MappedLocalClaim>
                        </Claim>'

if ! grep -q '<ClaimURI>role</ClaimURI>' "$CLAIM_CONFIG_FILE"; then
  awk -v block="$NEW_CLAIM" '
    BEGIN {insert=0}
    /<Claim>/ {claim_start=NR}
    /<ClaimURI>roles<\/ClaimURI>/ {roles_claim=claim_start}
    /<\/Claim>/ {
      if (NR == roles_claim+8) {
        print $0
        print block
        next
      }
    }
    { print $0 }
  ' "$CLAIM_CONFIG_FILE" > "${CLAIM_CONFIG_FILE}.tmp" && mv "${CLAIM_CONFIG_FILE}.tmp" "$CLAIM_CONFIG_FILE"
  echo "Added new Claim block for <ClaimURI>role</ClaimURI>."
else
  echo "Claim for <ClaimURI>role</ClaimURI> already exists. Skipping insertion."
fi

echo "Updating OIDC Scope configuration..."
OIDC_SCOPE_CONFIG_FILE="/home/wso2carbon/wso2am/repository/conf/identity/oidc-scope-config.xml"

NEW_SCOPE='    <Scope id="role" displayName="Roles" description="View roles the user belongs to.">
        <Claim>role</Claim>
    </Scope>'

if ! grep -q '<Scope id="role"' "$OIDC_SCOPE_CONFIG_FILE"; then
    awk -v block="$NEW_SCOPE" '
        /<\/Scopes>/ {
            print block
        }
        { print $0 }
    ' "$OIDC_SCOPE_CONFIG_FILE" > "${OIDC_SCOPE_CONFIG_FILE}.tmp" && mv "${OIDC_SCOPE_CONFIG_FILE}.tmp" "$OIDC_SCOPE_CONFIG_FILE"
    echo "Added new Scope block for id=\"role\"."
else
    echo "Scope with id=\"role\" already exists. Skipping insertion."
fi


echo "Starting WSO2 API Manager..."
/home/wso2carbon/wso2am/bin/api-manager.sh &

# Define the log file location
APIM_LOG_FILE="/home/wso2carbon/wso2am/repository/logs/wso2carbon.log"

# Wait for the API Manager to fully start by checking the log file for a specific message
echo "Waiting for WSO2 API Manager to start..."
while ! grep -q "Mgt Console URL" "$APIM_LOG_FILE"; do
    sleep 5
done

echo "WSO2 API Manager has started."

# Update the API Manager configuration
echo "Updating API Manager configuration..."
WEB_XML="/home/wso2carbon/wso2am/repository/deployment/server/webapps/oauth2/WEB-INF/web.xml"

CORS_FILTER='  <filter>
    <filter-name>CORS</filter-name>
    <filter-class>com.thetransactioncompany.cors.CORSFilter</filter-class>
    <init-param>
      <param-name>cors.allowOrigin</param-name>
      <param-value>*</param-value>
    </init-param>
    <init-param>
      <param-name>cors.supportedMethods</param-name>
      <param-value>GET, POST, HEAD, PUT, DELETE, OPTIONS</param-value>
    </init-param>
  </filter>
  <filter-mapping>
    <filter-name>CORS</filter-name>
    <url-pattern>*</url-pattern>
  </filter-mapping>
'

if ! grep -q 'com.thetransactioncompany.cors.CORSFilter' "$WEB_XML"; then
  awk -v block="$CORS_FILTER" '
    /<\/filter-mapping>/ { last=NR }
    { lines[NR] = $0 }
    END {
      for (i=1; i<=NR; ++i) {
        print lines[i]
        if (i == last) print block
      }
    }
  ' "$WEB_XML" > "${WEB_XML}.tmp" && mv "${WEB_XML}.tmp" "$WEB_XML"
  echo "CORS filter block added after last </filter-mapping> in web.xml"
else
  echo "CORS filter block already exists in web.xml, skipping insertion."
fi

echo "Create Application and generate keys..."
source /home/wso2/make_application.sh

echo "Create Roles and Users..."
source /home/wso2/make_roles_users.sh

# Now start the Micro Integrator
echo "Starting Micro Integrator..."
/home/wso2carbon/wso2mi/bin/micro-integrator.sh &

# Start MailHog service
/usr/local/bin/MailHog 2>&1 | tee /var/log/mailhog.log &

# Wait or check until client_id and client_secret are set
while [[ -z "$CONSUMER_KEY" || -z "$CONSUMER_SECRET" ]]; do
  echo "Waiting for client_id and client_secret..."
  sleep 2
done

# Update frontend .env with generated client_id and client_secret
cat <<EOF > /app/Bank_Application/.env
VITE_API_URL=https://localhost:8246
VITE_WSO2_AUTH_URL=https://localhost:9446/oauth2/authorize
VITE_WSO2_TOKEN_URL=https://localhost:9446/oauth2/token
VITE_WSO2_CLIENT_ID=$CONSUMER_KEY
VITE_WSO2_CLIENT_SECRET=$CONSUMER_SECRET
VITE_WSO2_CALLBACK_URL=http://localhost:5173/callback
VITE_WSO2_SCOPE=openid role profile
VITE_WSO2_LOGOUT_REDIRECT_URL=http://localhost:5173/logout

# You can add other .env values here as needed
EOF

# Build and start the frontend
cd /app/Bank_Application
npm run build
npm install -g serve
serve -s dist -l 5173 &

# Keep the script running
wait
