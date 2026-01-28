import ballerina/http;
import ballerina/io;
import ballerina/log;
import ballerina/sql;
import ballerina/uuid;
import ballerinax/mysql;
import ballerinax/mysql.driver as _;

// Define global type for Customer
public type Customer record {
    string customer_id?;
    string username;
    string first_name;
    string last_name;
    string email;
    string phone_number;
    string address;
    string password?;
    string role?;
};

public type UpdateCustomer record {
    string first_name?;
    string last_name?;
    string email?;
    string phone_number?;
    string address?;
};

configurable string host = ?;
configurable int port = ?;
configurable string username = ?;
configurable string password = ?;
configurable string database = ?;

// MySQL Client Configuration
final mysql:Client dbClient = check new (host, username, password, database, port);

service /crm on new http:Listener(9092) {

    // Create a new customer
    isolated resource function post customers(http:Caller caller, Customer customer) returns error? {
        customer.customer_id = uuid:createType1AsString();

        // check user already exists
        sql:ParameterizedQuery checkUserQuery = `SELECT * FROM customers WHERE username = ${customer.username}`;
        Customer|error existingCustomer = dbClient->queryRow(checkUserQuery);
        if existingCustomer is Customer {
            check caller->respond({
                status: http:STATUS_CONFLICT,
                message: "Customer already exists with the username: " + customer.username
            });
            return;
        } else {
            sql:ParameterizedQuery insertQuery = `INSERT INTO customers 
            (customer_id, username, first_name, last_name, email, phone_number, address) 
            VALUES (${customer.customer_id}, ${customer.username}, ${customer.first_name}, ${customer.last_name}, ${customer.email}, 
            ${customer.phone_number}, ${customer.address})`;

            var result = dbClient->execute(insertQuery);
            if result is sql:ExecutionResult {
                string password = customer.password ?: "user123";
                string role = customer.role ?: "bank_user_role";
                _ = check addUser(customer.username, password, role);
                Customer newCustomer = {
                    customer_id: customer.customer_id,
                    username: customer.username,
                    first_name: customer.first_name,
                    last_name: customer.last_name,
                    email: customer.email,
                    phone_number: customer.phone_number,
                    address: customer.address,
                    role: role
                };
                check caller->respond({
                    status: http:STATUS_CREATED,
                    message: "Customer created successfully",
                    data: newCustomer.toJson()
                });
                return;

            } else {
                log:printError("Error executing SQL query", err = result.toString());
                check caller->respond({
                    status: http:STATUS_INTERNAL_SERVER_ERROR,
                    message: "Failed to create customer"
                });
                return;
            }
        }
    }

    // Retrieve a customer by ID
    isolated resource function get customers/[string customerID](http:Caller caller) returns error? {
        sql:ParameterizedQuery selectQuery = `SELECT * FROM customers WHERE customer_id = ${customerID}`;

        Customer customer = check dbClient->queryRow(selectQuery);
        check caller->respond(customer.toJson());
    };

    // Retrieve customers by username
    isolated resource function get customers/username/[string username](http:Caller caller) returns error? {
        sql:ParameterizedQuery selectQuery = `SELECT * FROM customers WHERE username = ${username}`;

        Customer customer = check dbClient->queryRow(selectQuery);
        check caller->respond(customer.toJson());
    }

    // Retrieve all customers
    isolated resource function get customers(http:Caller caller) returns error? {
        sql:ParameterizedQuery selectQuery = `SELECT * FROM customers ORDER BY created_at DESC`;

        Customer[] customers = [];
        stream<Customer, sql:Error?> customerStream = dbClient->query(selectQuery);

        check from Customer customer in customerStream
            do {
                customers.push(customer);
            };

        check customerStream.close();
        return check caller->respond(customers.toJson());

    };

    // Update customer details by ID
    isolated resource function put customers/[string customerID](http:Caller caller, UpdateCustomer customerDetails) returns error? {
        int updateFieldCount = customerDetails.keys().length();

        sql:ParameterizedQuery updateQuery = ``;
        int keyCount = 0;

        if customerDetails.hasKey("address") {
            updateQuery = sql:queryConcat(updateQuery, `address = ${customerDetails.address}`);
            keyCount = keyCount + 1;
            if updateFieldCount > keyCount {
                updateQuery = sql:queryConcat(updateQuery, `, `);
            }
        }
        if customerDetails.hasKey("first_name") {
            updateQuery = sql:queryConcat(updateQuery, `first_name = ${customerDetails.first_name}`);
            keyCount = keyCount + 1;
            if updateFieldCount > keyCount {
                updateQuery = sql:queryConcat(updateQuery, `, `);
            }
        }
        if customerDetails.hasKey("last_name") {
            updateQuery = sql:queryConcat(updateQuery, `last_name = ${customerDetails.last_name}`);
            keyCount = keyCount + 1;
            if updateFieldCount > keyCount {
                updateQuery = sql:queryConcat(updateQuery, `, `);
            }
        }
        if customerDetails.hasKey("email") {
            updateQuery = sql:queryConcat(updateQuery, `email = ${customerDetails.email}`);
            keyCount = keyCount + 1;
            if updateFieldCount > keyCount {
                updateQuery = sql:queryConcat(updateQuery, `, `);
            }
        }
        if customerDetails.hasKey("phone_number") {
            updateQuery = sql:queryConcat(updateQuery, `phone_number = ${customerDetails.phone_number}`);
            keyCount = keyCount + 1;
            if updateFieldCount > keyCount {
                updateQuery = sql:queryConcat(updateQuery, `, `);
            }
        }

        updateQuery = sql:queryConcat(`UPDATE customers SET `, updateQuery, ` WHERE customer_id = ${customerID}`);

        var result = dbClient->execute(updateQuery);
        if result is error {
            log:printError("Error executing SQL query", err = result.toString());
            return error("Failed to update customer");
        }

        sql:ParameterizedQuery selectQuery = `SELECT * FROM customers WHERE customer_id = ${customerID}`;
        Customer customer = check dbClient->queryRow(selectQuery);
        check caller->respond(customer.toJson());

    }

    // Delete a customer by ID
    isolated resource function delete customers/[string customerID](http:Caller caller) returns error? {
        sql:ParameterizedQuery deleteQuery = `DELETE FROM customers WHERE customer_id = ${customerID}`;
        var result = dbClient->execute(deleteQuery);

        if result is sql:ExecutionResult && result.affectedRowCount > 0 {
            check caller->respond({status: http:STATUS_NO_CONTENT});

        } else if result is sql:ExecutionResult && result.affectedRowCount == 0 {
            return error("Customer not found");
        } else {
            return error("Failed to delete customer");
        }
    }
}

// ============================ Create User in WSO2 APIM ============================

// Change the host and port as per your WSO2 APIM configuration
final http:Client userAdminClient = check new ("https://localhost:9446", {
    secureSocket: {
        enable: false
    }
});

public isolated function getSoapEnvelope(string username, string password, string role) returns xml {
    return xml `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:xsd="http://org.apache.axis2/xsd" xmlns:xsd1="http://common.mgt.user.carbon.wso2.org/xsd">
            <soapenv:Header/>
            <soapenv:Body>
                <xsd:addUser>
                    <xsd:userName>${username}</xsd:userName>
                    <xsd:password>${password}</xsd:password>
                    <xsd:roles>${role}</xsd:roles>
                </xsd:addUser>
            </soapenv:Body>
        </soapenv:Envelope>
    `;
}

public isolated function addUser(string username, string password, string role) returns error? {
    xml payload = getSoapEnvelope(username, password, role);

    http:Request req = new;
    req.setHeader("Content-Type", "text/xml");
    req.setHeader("SOAPAction", "urn:addUser");
    req.setHeader("Authorization", "Basic YWRtaW46YWRtaW4="); // Base64 encoded "admin:admin"
    req.setPayload(payload);

    http:Response resp = check userAdminClient->post("/services/UserAdmin", req);
    io:println("Response status: ", resp);
}
