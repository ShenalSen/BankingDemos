#!/bin/bash

# Step 1: Register DCR client
printf "= Obtaining API Manager access token"
DCR_RESPONSE=$(curl -sk -X POST https://localhost:9446/client-registration/v0.17/register \
-H "Authorization: Basic YWRtaW46YWRtaW4=" \
-H "Content-Type: application/json" \
-d '{
    "callbackUrl": "www.google.lk",
    "clientName": "rest_api_client",
    "owner": "admin",
    "grantType": "password refresh_token",
    "saasApp": true
}')


# Extract clientId and clientSecret using grep and awk
CLIENT_ID=$(echo $DCR_RESPONSE | grep -o '"clientId":"[^"]*' | awk -F'"' '{print $4}')
CLIENT_SECRET=$(echo $DCR_RESPONSE | grep -o '"clientSecret":"[^"]*' | awk -F'"' '{print $4}')

# Step 2: Base64 encode clientId:clientSecret
ENCODED_CREDENTIALS=$(echo -n "$CLIENT_ID:$CLIENT_SECRET" | base64)

# Step 3: Get access token
ACCESS_TOKEN=$(curl -sk https://localhost:9446/oauth2/token \
-H "Authorization: Basic $ENCODED_CREDENTIALS" \
-d "grant_type=password&username=admin&password=admin&scope=apim:subscribe apim:app_manage apim:sub_manage apim:app_import_export apim:api_publish apim:api_manage" | grep -o '"access_token":"[^"]*' | awk -F'"' '{print $4}')
printf "\r✅ Obtained API Manager access token: $ACCESS_TOKEN\n"

# Step 4: Check if Application is already exist and delete it
APPLICATION_UUID=$(curl -sk "https://localhost:9446/api/am/devportal/v3/applications?query=SampleMonetizationApp" \
  -H "Authorization: Bearer $ACCESS_TOKEN" | grep -o '"applicationId":"[^"]*' | awk -F'"' '{print $4}')
if [ ! -z "$APPLICATION_UUID" ]; then
  printf "\rOops deleting an old app with the same name first..."
  curl -sk -H "Authorization: Bearer $ACCESS_TOKEN" \
    -X DELETE "https://localhost:9446/api/am/devportal/v3/applications/$APPLICATION_UUID"
fi

# Step 5: Create Application
APPLICATION_UUID=$(curl -sk -X POST "https://localhost:9446/api/am/devportal/v3/applications" \
-H "Authorization: Bearer $ACCESS_TOKEN" \
-H "Content-Type: application/json" \
-d '{
  "name": "Bank Application",
  "throttlingPolicy": "Unlimited",
  "description": "Sample App for Monetization",
  "tokenType": "JWT"
}' | grep -o '"applicationId":"[^"]*' | awk -F'"' '{print $4}')
printf "\r✅ Created Application with UUID: $APPLICATION_UUID\n"

# Step 6: Generate Keys
RESPONSE=$(curl -sk -X POST "https://localhost:9446/api/am/devportal/v3/applications/$APPLICATION_UUID/generate-keys" \
-H "Authorization: Bearer $ACCESS_TOKEN" \
-H "Content-Type: application/json" \
-d '{
    "keyType": "PRODUCTION",
    "keyManager": "Resident Key Manager",
    "grantTypesToBeSupported": [
        "client_credentials",
        "password"
    ],
    "callbackUrl":"regexp=(http://localhost:5173/callback|http://localhost:5173/logout)",
    "validityTime": "36000"
}')
printf "\r✅ Generated Keys for Application: $APPLICATION_UUID\n"

CONSUMER_KEY=$(echo "$RESPONSE" | grep -o '"consumerKey":"[^"]*' | awk -F'"' '{print $4}')
CONSUMER_SECRET=$(echo "$RESPONSE" | grep -o '"consumerSecret":"[^"]*' | awk -F'"' '{print $4}')

printf "\r✅🔑 Consumer Key: $CONSUMER_KEY\n"
printf "\r✅🔑 Consumer Secret: $CONSUMER_SECRET\n"

# STEP 6: Get all applications (SOAP)
printf "= Getting all applications info via SOAP...\n"
ALL_APPS_RESPONSE=$(curl -sk --location 'https://localhost:9446/services/IdentityApplicationManagementService' \
  --header 'Content-Type: text/xml' \
  --header 'SOAPAction: "urn:getAllApplicationBasicInfo"' \
  --header 'Authorization: Basic YWRtaW46YWRtaW4=' \
  --data '<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:xsd="http://org.apache.axis2/xsd">
      <soapenv:Header/>
      <soapenv:Body>
          <xsd:getAllApplicationBasicInfo/>
      </soapenv:Body>
  </soapenv:Envelope>')

# Select application name
APP_NAME=$(echo "$ALL_APPS_RESPONSE" | grep -oP '(?<=<ax2231:applicationName>).*?(?=</ax2231:applicationName>)' | head -n1)
printf "= Selected application name: $APP_NAME\n"

# STEP 7: Get application details
APP_DETAIL_SOAP_BODY="<soapenv:Envelope xmlns:soapenv=\"http://schemas.xmlsoap.org/soap/envelope/\" xmlns:ns1=\"http://org.apache.axis2/xsd\">
  <soapenv:Header/>
  <soapenv:Body>
    <ns1:getApplication>
      <applicationName>$APP_NAME</applicationName>
    </ns1:getApplication>
  </soapenv:Body>
</soapenv:Envelope>"

APP_DETAILS=$(curl -sk --location 'https://localhost:9446/services/IdentityApplicationManagementService' \
  --header 'Content-Type: text/xml;charset=UTF-8' \
  --header 'SOAPAction: urn:getApplication' \
  --header 'Authorization: Basic YWRtaW46YWRtaW4=' \
  --data "$APP_DETAIL_SOAP_BODY")


# Save SOAP response to a file (for xmlstarlet to use)
echo "$APP_DETAILS" > /tmp/app_details.xml

# Use the correct XML namespace from response
NAMESPACE="http://model.common.application.identity.carbon.wso2.org/xsd"

# Extract values using xmlstarlet
applicationName=$(xmlstarlet sel -N ax="$NAMESPACE" -t -v "//ax:applicationName" /tmp/app_details.xml)
description=$(xmlstarlet sel -N ax="$NAMESPACE" -t -v "//ax:description" /tmp/app_details.xml)
oauthConsumerSecret=$(xmlstarlet sel -N ax="$NAMESPACE" -t -v "//ax:properties[ax:name='oauthConsumerSecret']/ax:value" /tmp/app_details.xml)
inboundAuthKey=$(xmlstarlet sel -N ax="$NAMESPACE" -t -v "//ax:inboundAuthKey" /tmp/app_details.xml)
applicationID=$(xmlstarlet sel -N ax="$NAMESPACE" -t -v "//ax:applicationID" /tmp/app_details.xml)

# Update SOAP request
NEW_SOAP_BODY=$(cat <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:ax2231="http://model.common.application.identity.carbon.wso2.org/xsd">
   <soapenv:Header/>
   <soapenv:Body>
      <ns1:updateApplication xmlns:ns1="http://org.apache.axis2/xsd">
         <serviceProvider>
            <ax2231:accessUrl></ax2231:accessUrl>
            <ax2231:applicationID>$applicationID</ax2231:applicationID>
            <ax2231:applicationName>$applicationName</ax2231:applicationName>
            <ax2231:certificateContent/>
            <ax2231:claimConfig>
                <ax2231:alwaysSendMappedLocalSubjectId>false</ax2231:alwaysSendMappedLocalSubjectId>
                <ax2231:claimMappings>
                    <ax2231:defaultValue/>
                    <ax2231:localClaim>
                        <ax2231:claimId>0</ax2231:claimId>
                        <ax2231:claimUri>http://wso2.org/claims/username</ax2231:claimUri>
                    </ax2231:localClaim>
                    <ax2231:mandatory>false</ax2231:mandatory>
                    <ax2231:remoteClaim>
                        <ax2231:claimId>0</ax2231:claimId>
                        <ax2231:claimUri>http://wso2.org/claims/username</ax2231:claimUri>
                    </ax2231:remoteClaim>
                    <ax2231:requested>true</ax2231:requested>
                </ax2231:claimMappings>
                <ax2231:claimMappings>
                    <ax2231:defaultValue/>
                    <ax2231:localClaim>
                        <ax2231:claimId>0</ax2231:claimId>
                        <ax2231:claimUri>http://wso2.org/claims/role</ax2231:claimUri>
                    </ax2231:localClaim>
                    <ax2231:mandatory>false</ax2231:mandatory>
                    <ax2231:remoteClaim>
                        <ax2231:claimId>0</ax2231:claimId>
                        <ax2231:claimUri>http://wso2.org/claims/role</ax2231:claimUri>
                    </ax2231:remoteClaim>
                    <ax2231:requested>true</ax2231:requested>
                </ax2231:claimMappings>
                <ax2231:localClaimDialect>true</ax2231:localClaimDialect>
                <ax2231:roleClaimURI></ax2231:roleClaimURI>
                <ax2231:userClaimURI/>
            </ax2231:claimConfig>
            <ax2231:description>$description</ax2231:description>
            <ax2231:discoverable>false</ax2231:discoverable>
            <ax2231:imageUrl></ax2231:imageUrl>
            <ax2231:inboundAuthenticationConfig>
                <ax2231:inboundAuthenticationRequestConfigs>
                    <ax2231:friendlyName/>
                    <ax2231:inboundAuthKey>$inboundAuthKey</ax2231:inboundAuthKey>
                    <ax2231:inboundAuthType>oauth2</ax2231:inboundAuthType>
                    <ax2231:inboundConfigType>standardAPP</ax2231:inboundConfigType>
                    <ax2231:inboundConfiguration/>
                    <ax2231:properties>
                        <ax2231:advanced>false</ax2231:advanced>
                        <ax2231:confidential>false</ax2231:confidential>
                        <ax2231:defaultValue/>
                        <ax2231:description/>
                        <ax2231:displayName/>
                        <ax2231:displayOrder>0</ax2231:displayOrder>
                        <ax2231:groupId>0</ax2231:groupId>
                        <ax2231:name>oauthConsumerSecret</ax2231:name>
                        <ax2231:required>false</ax2231:required>
                        <ax2231:type/>
                        <ax2231:value>$oauthConsumerSecret</ax2231:value>
                    </ax2231:properties>
                </ax2231:inboundAuthenticationRequestConfigs>
            </ax2231:inboundAuthenticationConfig>
            <ax2231:inboundProvisioningConfig>
                <ax2231:dumbMode>false</ax2231:dumbMode>
                <ax2231:provisioningEnabled>false</ax2231:provisioningEnabled>
                <ax2231:provisioningUserStore></ax2231:provisioningUserStore>
            </ax2231:inboundProvisioningConfig>
            <ax2231:jwksUri></ax2231:jwksUri>
            <ax2231:localAndOutBoundAuthenticationConfig>
                <ax2231:alwaysSendBackAuthenticatedListOfIdPs>false</ax2231:alwaysSendBackAuthenticatedListOfIdPs>
                <ax2231:authenticationScriptConfig/>
                <ax2231:authenticationStepForAttributes/>
                <ax2231:authenticationStepForSubject/>
                <ax2231:authenticationType>default</ax2231:authenticationType>
                <ax2231:enableAuthorization>false</ax2231:enableAuthorization>
                <ax2231:skipConsent>false</ax2231:skipConsent>
                <ax2231:skipLogoutConsent>false</ax2231:skipLogoutConsent>
                <ax2231:subjectClaimUri/>
                <ax2231:useTenantDomainInLocalSubjectIdentifier>false</ax2231:useTenantDomainInLocalSubjectIdentifier>
                <ax2231:useUserstoreDomainInLocalSubjectIdentifier>false</ax2231:useUserstoreDomainInLocalSubjectIdentifier>
                <ax2231:useUserstoreDomainInRoles>true</ax2231:useUserstoreDomainInRoles>
            </ax2231:localAndOutBoundAuthenticationConfig>
            <ax2231:managementApp>false</ax2231:managementApp>
            <ax2231:outboundProvisioningConfig>
                <ax2231:provisionByRoleList/>
            </ax2231:outboundProvisioningConfig>
            <ax2231:owner>
                <ax2231:loggableUserId>admin@carbon.super</ax2231:loggableUserId>
                <ax2231:tenantDomain>carbon.super</ax2231:tenantDomain>
                <ax2231:userName>admin</ax2231:userName>
                <ax2231:userStoreDomain>PRIMARY</ax2231:userStoreDomain>
            </ax2231:owner>
            <ax2231:permissionAndRoleConfig/>
            <ax2231:saasApp>true</ax2231:saasApp>
            <ax2231:spProperties>
                <ax2231:displayName/>
                <ax2231:name>useUserIdForDefaultSubject</ax2231:name>
                <ax2231:value>true</ax2231:value>
            </ax2231:spProperties>
            <ax2231:spProperties>
                <ax2231:displayName>Is Management Application</ax2231:displayName>
                <ax2231:name>isManagementApp</ax2231:name>
                <ax2231:value>false</ax2231:value>
            </ax2231:spProperties>
            <ax2231:spProperties>
                <ax2231:displayName>DOMAIN_IN_ROLES</ax2231:displayName>
                <ax2231:name>USE_DOMAIN_IN_ROLES</ax2231:name>
                <ax2231:value>true</ax2231:value>
            </ax2231:spProperties>
            <ax2231:spProperties>
                <ax2231:displayName>Skip Logout Consent</ax2231:displayName>
                <ax2231:name>skipLogoutConsent</ax2231:name>
                <ax2231:value>false</ax2231:value>
            </ax2231:spProperties>
            <ax2231:spProperties>
                <ax2231:displayName/>
                <ax2231:name>DisplayName</ax2231:name>
                <ax2231:value>Bank Application</ax2231:value>
            </ax2231:spProperties>
            <ax2231:spProperties>
                <ax2231:displayName>Skip Consent</ax2231:displayName>
                <ax2231:name>skipConsent</ax2231:name>
                <ax2231:value>false</ax2231:value>
            </ax2231:spProperties>
            <ax2231:spProperties>
                <ax2231:displayName>Logout Return URL</ax2231:displayName>
                <ax2231:name>logoutReturnUrl</ax2231:name>
                <ax2231:value>.*</ax2231:value>
            </ax2231:spProperties>
            <ax2231:templateId></ax2231:templateId>
            <ax2231:tenantDomain>carbon.super</ax2231:tenantDomain>
         </serviceProvider>
      </ns1:updateApplication>
   </soapenv:Body>
</soapenv:Envelope>
EOF
)

# STEP 9: Update application with new claimConfig
UPDATE_RESPONSE=$(curl -sk --location 'https://localhost:9446/services/IdentityApplicationManagementService' \
  --header 'Content-Type: text/xml;charset=UTF-8' \
  --header 'SOAPAction: urn:updateApplication' \
  --header 'Authorization: Basic YWRtaW46YWRtaW4=' \
  --data "$NEW_SOAP_BODY")

if echo "$UPDATE_RESPONSE" | grep -q '<soapenv:Fault>'; then
  echo "❌ SOAP Fault (error):"
  echo "$UPDATE_RESPONSE"
elif echo "$UPDATE_RESPONSE" | grep -q 'xsi:nil="true"'; then
  echo "✅ Successfully updated claims for $APP_NAME"
else
  echo "⚠️ Application update may have failed, check response:"
  echo "$UPDATE_RESPONSE"
fi

