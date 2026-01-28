import ballerina/http;
import ballerina/sql;
import ballerina/time;
import ballerinax/mysql;
import ballerinax/mysql.driver as _;

configurable string username = ?;
configurable string password = ?;
configurable string host = ?;
configurable int port = ?;
configurable string database = ?;

final mysql:Client dbClient = check new (host, username, password, database, port);

public type ApplicationDetails record {
    string reference_number;
    string applicant_name;
    string date_of_birth;
    string social_security_number;
    int credit_score;
    CreditReport credit_report;
    string request_purpose;
    string timestamp;
};

public type CreditReport record {
    string credit_history;
    string credit_utilization;
    int credit_accounts;
    int late_payments;
    int collections;
    int public_records;
};

service /cib on new http:Listener(9091) {

    resource function post creditscore(@http:Payload json request) returns ApplicationDetails|error {
        string socialSecurityNumberFromRequest = (check request.social_security_number).toString();
        sql:ParameterizedQuery query = `SELECT credit_score FROM applications WHERE social_security_number = ${socialSecurityNumberFromRequest}`;

        int|error creditscore = dbClient->queryRow(query, int);
        if creditscore is error {
            return error("Invalid Social Security Number");
        }
        sql:ParameterizedQuery updateQuery = `UPDATE requests SET credit_score = ${creditscore} WHERE social_security_number = ${socialSecurityNumberFromRequest}`;
        sql:ExecutionResult _ = check dbClient->execute(updateQuery);

        sql:ParameterizedQuery applicationDetailsQuery = `SELECT reference_number, applicant_name, date_of_birth, social_security_number, credit_score FROM applications WHERE social_security_number = ${socialSecurityNumberFromRequest}`;
        ApplicationDetails applicationDetails = check dbClient->queryRow(applicationDetailsQuery, ApplicationDetails);
        sql:ParameterizedQuery creditReportQuery = `SELECT credit_history, credit_utilization, credit_accounts, late_payments, collections, public_records FROM applications WHERE social_security_number = ${socialSecurityNumberFromRequest}`;
        CreditReport creditReport = check dbClient->queryRow(creditReportQuery, CreditReport);

        applicationDetails.credit_report = creditReport;
        applicationDetails.request_purpose = (check request.request_purpose).toString();
        applicationDetails.timestamp = time:utcToString(time:utcNow()).substring(0, 20);

        return (applicationDetails);
    }
}
