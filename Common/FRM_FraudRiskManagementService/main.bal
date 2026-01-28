import ballerina/http;
// import ballerina/io;
import ballerina/sql;
import ballerinax/mysql;
import ballerinax/mysql.driver as _;

configurable string username = ?;
configurable string password = ?;
configurable string host = ?;
configurable int port = ?;
configurable string database = ?;

final mysql:Client dbClient = check new (host, username, password, database, port);

public type FraudDetails record {
    string merchant_id;
    string transaction_id;
    string status;
    decimal score;
    string? reason;
};

service /frm on new http:Listener(9096) {
    resource function post validate(@http:Payload json fraudDetailsRequest) returns json|error {

        string creditCardNumber = (check fraudDetailsRequest.card_number).toString();
        sql:ParameterizedQuery query = `SELECT * FROM fraud_details WHERE credit_card_number = ${creditCardNumber}`;
        FraudDetails|error fraudDetails = check dbClient->queryRow(query);
        if fraudDetails is error {
            json response = {
                "status": "declined",
                "message": "Invalid credit card number.",
                "reason": "No matching records in the fraud database."
            };
            return response;
        }
        if fraudDetails.status == "approved" {
            json|error response = {
                "credit_card_number": creditCardNumber,
                "merchant_id": fraudDetails.merchant_id,
                "transaction_id": fraudDetails.transaction_id,
                "status": fraudDetails.status,
                "score": fraudDetails.score,
                "message": "Transaction successfully approved. No fraudulent activity detected."
            };
            return response;
        } else {
            json message = {
                "message": "Transaction declined. High-risk indicators detected."
            };
            json|error response = fraudDetails.toJson().mergeJson(message);
            return response;
        }
        // json|io:Error fraudDetails = io:fileReadJson(fraudDetailsFile);

        // if fraudDetails is json[] {

        //     foreach var item in fraudDetails {
        //         if (item is json) {
        //             string merchantIdFromDataSet = (check item.merchant_id).toString();
        //             if (merchantIdFromDataSet == merchantIdFromRequest) {
        //                 json message;
        //                 if((check item.status).toString() == "approved"){
        //                     message = {
        //                         "message": "Transaction successfully approved. No fraudulent activity detected."
        //                     };
        //                 }else{
        //                     message = {
        //                         "message": "Transaction declined. High-risk indicators detected."
        //                     };
        //                 }

        //                 json|error response = item.mergeJson(message);

        //                 return response;
        //             }
        //         }
        //     }
        //     return error("Invalid merchant Id");
        // }

    }
}
