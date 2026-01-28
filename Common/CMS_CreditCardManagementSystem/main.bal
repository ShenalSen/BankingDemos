import ballerina/http;
import ballerina/random;
import ballerina/sql;
import ballerinax/mysql;
import ballerinax/mysql.driver as _;

configurable string username = ?;
configurable string password = ?;
configurable string host = ?;
configurable int port = ?;
configurable string database = ?;

final mysql:Client dbClient = check new (host, username, password, database, port);

public type CreditCardRequest record {
    string customer_id;
    string name;
    string email;
    string social_security_number?;
    string phone;
    string address;
    int credit_limit?;
    int approved_credit_limit?;
    int annual_income?;
    string employment_status?;
};

service /cms on new http:Listener(9090) {
    resource function post creditcardrequest_application(@http:Payload json request) returns json|error {

        int application_id = check random:createIntInRange(10000, 1000000);

        string customer_id = check request.customer_id;
        string name = check request.name;
        string email = check request.email;
        string? social_security_number = ();
        if request.social_security_number is string {
            social_security_number = check request.social_security_number;
        }
        string phone = check request.phone;
        string address = check request.address;
        int annual_income = check int:fromString(check request.annual_income);
        int credit_limit = check int:fromString(check request.credit_limit);
        string employment_status = check request.employment_status;

        json updatedRequest = {
            customer_id: customer_id,
            name: name,
            email: email,
            social_security_number: social_security_number,
            phone: phone,
            address: address,
            credit_limit: credit_limit,
            annual_income: annual_income,
            employment_status: employment_status
        };

        CreditCardRequest creditCardRequest = check updatedRequest.cloneWithType(CreditCardRequest);
        string status = "PENDING";
        string message = "Credit card request is currently being processed for approval";

        json additionalProperties = {
            "application_id": application_id.toString(),
            "status": status,
            "message": message
        };

        json|error response = additionalProperties.mergeJson(updatedRequest);
        sql:ParameterizedQuery query = `INSERT INTO requests (application_id, customer_id, status, message, name, social_security_number, email, phone, address, credit_limit, annual_income, employment_status) 
                        VALUES (${application_id.toString()},${creditCardRequest.customer_id},${status},${message},${creditCardRequest.name},${creditCardRequest.social_security_number},${creditCardRequest.email},${creditCardRequest.phone},${creditCardRequest.address},${creditCardRequest.credit_limit},${creditCardRequest.annual_income},${creditCardRequest.employment_status})`;

        sql:ExecutionResult _ = check dbClient->execute(query);

        return response;
    }

    // Get Status function
    resource function get creditcardrequest_application/[string application_id]() returns json|error? {
        sql:ParameterizedQuery statusQuery = `SELECT status FROM requests WHERE application_id = ${application_id}`;
        string|error status = dbClient->queryRow(statusQuery, string);
        if status is error {
            return error("Invalid application Id");
        }

        json result = {
            "application_id": application_id,
            "status": status,
            "message": "Credit card request (Application ID: " + application_id + ") is in " + status
        };
        return result;
    }

    //update status function
    isolated resource function put updateStatus/[string application_id](@http:Payload json updateStatus) returns json|error {
        string status = (check updateStatus.status).toString();
        string message = "Credit card request is approved";

        sql:ParameterizedQuery statusQuery = `UPDATE requests SET status = ${status}, message = ${message} WHERE application_id = ${application_id}`;
        sql:ExecutionResult|error result = dbClient->execute(statusQuery);

        if result is error {
            return error("Invalid application Id");
        }

        sql:ParameterizedQuery query = `SELECT * FROM requests WHERE application_id = ${application_id}`;
        CreditCardRequest|error response = check dbClient->queryRow(query, CreditCardRequest);
        if response is error {
            return error("Invalid application Id");
        }
        return response.toJson();
    }

    // Get all requests
    resource function get creditcardrequest_application() returns json|error {
        sql:ParameterizedQuery selectQuery = `SELECT * FROM requests ORDER BY created_at DESC`;
        CreditCardRequest[] requests = [];
        stream<CreditCardRequest, sql:Error?> requestStream = dbClient->query(selectQuery);
        check from CreditCardRequest request in requestStream
            do {
                requests.push(request);
            };
        check requestStream.close();
        return requests.toJson();
    }

    // Get application ids by customer_id
    resource function get creditcardrequest_application/customer_id/[string customer_id]() returns json|error {
        sql:ParameterizedQuery selectQuery = `SELECT application_id FROM requests where customer_id=${customer_id} ORDER BY created_at DESC`;
        stream<record {string application_id;}, sql:Error?> applicationStream = dbClient->query(selectQuery);
        string[] application_ids = [];
        check from record {string application_id;} row in applicationStream
            do {
                application_ids.push(row.application_id);
            };
        check applicationStream.close();
        return application_ids;
    }

}

