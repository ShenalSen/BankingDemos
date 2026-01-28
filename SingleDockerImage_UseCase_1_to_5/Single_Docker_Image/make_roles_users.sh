#!/bin/bash

# Array of roles to add
roles=("bank_admin_role" "bank_user_role" "bank_manager_role" "bank_teller_role")

echo "Adding roles..."
for role in "${roles[@]}"
do
  curl -k  --location 'https://localhost:9446/services/UserAdmin' \
  --header 'Content-Type: text/xml' \
  --header 'SOAPAction: "urn:addRole"' \
  --header 'Authorization: Basic YWRtaW46YWRtaW4=' \
  --data "<soapenv:Envelope xmlns:soapenv=\"http://schemas.xmlsoap.org/soap/envelope/\" xmlns:xsd=\"http://org.apache.axis2/xsd\">
    <soapenv:Header/>
    <soapenv:Body>
        <xsd:addRole>
            <xsd:roleName>${role}</xsd:roleName>
            <xsd:isSharedRole>false</xsd:isSharedRole>
        </xsd:addRole>
    </soapenv:Body>
</soapenv:Envelope>"
  echo -e "\nAdded role: $role\n"
done

# Define users and their roles
usernames=("bank_admin" "bank_user1" "bank_manager" "bank_teller")
passwords=("admin123" "user123" "manager123" "teller123")
userroles=("bank_admin_role" "bank_user_role" "bank_manager_role" "bank_teller_role")

echo "Adding users..."
for i in "${!usernames[@]}"
do
  curl -k  --location 'https://localhost:9446/services/UserAdmin' \
  --header 'Content-Type: text/xml' \
  --header 'SOAPAction: "urn:addUser"' \
  --header 'Authorization: Basic YWRtaW46YWRtaW4=' \
  --data "<soapenv:Envelope xmlns:soapenv=\"http://schemas.xmlsoap.org/soap/envelope/\" xmlns:xsd=\"http://org.apache.axis2/xsd\" xmlns:xsd1=\"http://common.mgt.user.carbon.wso2.org/xsd\">
    <soapenv:Header/>
    <soapenv:Body>
        <xsd:addUser>
            <xsd:userName>${usernames[$i]}</xsd:userName>
            <xsd:password>${passwords[$i]}</xsd:password>
            <xsd:roles>${userroles[$i]}</xsd:roles>
        </xsd:addUser>
    </soapenv:Body>
</soapenv:Envelope>"
  echo -e "\nAdded user: ${usernames[$i]} with role: ${userroles[$i]}\n"
done
