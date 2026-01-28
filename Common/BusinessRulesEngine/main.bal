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

type CreditInfo record {
    int credit_limit;
    int credit_score;
};

service /bre on new http:Listener(9094) {

    resource function post validate/credit_limit(@http:Payload json creditLimitRequest) returns json|error {

        if ((check creditLimitRequest.credit_rating).toString() == "Poor") {
            return {
                "message": "Poor credit rating.Application rejected"
            };
        }

        else {

            string userIdFromRequest = (check creditLimitRequest.user_id).toString();
            sql:ParameterizedQuery query = `SELECT credit_limit FROM credit_rating WHERE user_id = ${userIdFromRequest}`;
            int|error result = dbClient->queryRow(query, int);

            if result is error {
                return error("Invalid user Id");
            }

            int approved_credit_limit = result;
            if (approved_credit_limit > 0) {
                json additionalProperties = {
                    "approved_credit_limit": approved_credit_limit,
                    "message": "Credit limit request approved. Approved credit limit is $" + approved_credit_limit.toString()
                };
                json|error response = creditLimitRequest.mergeJson(additionalProperties);
                return response;
            }

        }
    }

    resource function post validate/credit_limit_no_rating(@http:Payload json creditLimitRequest) returns json|error|error {

        string userIdFromRequest = (check creditLimitRequest.user_id).toString();
        sql:ParameterizedQuery query = `SELECT credit_limit, credit_score FROM credit_rating WHERE user_id = ${userIdFromRequest}`;

        CreditInfo|error result = dbClient->queryRow(query);
        if result is error {
            return error("Invalid user Id");
        }

        int random_value = check random:createIntInRange(15, 25);
        int new_credit_limit = (result.credit_score - 500) * random_value;

        if new_credit_limit < 2000 {
            new_credit_limit = 2000;
        } else if new_credit_limit > 20000 {
            new_credit_limit = 20000;
        }

        int approved_credit_limit = new_credit_limit;

        if approved_credit_limit > result.credit_limit {
            approved_credit_limit = result.credit_limit;
        }

        if (approved_credit_limit > 0) {
            json additionalProperties = {
                    "approved_credit_limit": approved_credit_limit,
                    "message": "Credit limit request approved. Approved credit limit is $" + approved_credit_limit.toString()
                };
            json|error response = creditLimitRequest.mergeJson(additionalProperties);
            return response;
        }

    }
}
