import ballerina/http;
import ballerina/log;
import ballerina/random;
import ballerina/regex;
import ballerina/sql;
import ballerina/time;
import ballerina/uuid;
import ballerinax/mysql;
import ballerinax/mysql.driver as _;

configurable string username = ?;
configurable string password = ?;
configurable string host = ?;
configurable int port = ?;
configurable string database = ?;

final mysql:Client dbClient = check new (host, username, password, database, port);

service /cbs on new http:Listener(9095) {

    resource function get users/search(string first_name, string last_name, string social_security_number) returns User|error {

        string name = string:'join(" ", first_name, last_name);
        sql:ParameterizedQuery query = `SELECT * FROM user_details WHERE name = ${name} AND social_security_number = ${social_security_number}`;
        User|error user = dbClient->queryRow(query, User);
        if user is error {
            return error("Invalid User details");
        }
        return user;
    }

    resource function get users/[string customer_id]() returns User|error {

        // string name = string:'join(" ", first_name, last_name);
        sql:ParameterizedQuery query = `SELECT * FROM user_details WHERE customer_id=${customer_id}`;
        User|error user = dbClient->queryRow(query, User);
        if user is error {
            return error("Invalid User details");
        }
        return user;
    }

    resource function post accounts(InputAccount inputAccount) returns Account|error {
        Account account = {
            account_id: uuid:createType1AsString(),
            customer_id: inputAccount.customer_id,
            account_type: inputAccount.account_type,
            balance: inputAccount.initial_deposit,
            currency: inputAccount.currency,
            created_at: time:utcToString(time:utcNow())
        };
        sql:ParameterizedQuery query = `INSERT INTO accounts (account_id, customer_id, account_type, balance, currency, created_at) VALUES (${account.account_id}, ${account.customer_id}, ${account.account_type}, ${account.balance}, ${account.currency}, ${account.created_at})`;
        sql:ExecutionResult|error result = dbClient->execute(query);
        if result is error {
            log:printError("Error executing SQL query", err = result.toString());
            return error("Invalid Account details");
        }
        return account;

    };

    resource function get accounts/[string account_id]() returns Account|error {
        sql:ParameterizedQuery query = `SELECT * FROM accounts WHERE account_id=${account_id}`;
        Account|error account = dbClient->queryRow(query, Account);
        if account is error {
            return error("Invalid Account details");
        }
        return account;
    };

    resource function put accounts/[string account_id](UpdateAccount UpdateAccount) returns json|error {
        if UpdateAccount.hasKey("account_type") {
            sql:ParameterizedQuery query = `UPDATE accounts SET account_type = ${UpdateAccount.account_type} WHERE account_id = ${account_id}`;
            sql:ExecutionResult|error result = dbClient->execute(query);
            if result is error {
                return error("Invalid Account Id");
            }
            return {message: "Account updated successfully"};
        }
        if UpdateAccount.hasKey("amount") {
            sql:ParameterizedQuery selectQuery = `SELECT balance FROM accounts WHERE account_id = ${account_id}`;
            decimal balance = check dbClient->queryRow(selectQuery, decimal);

            if UpdateAccount.amount < <decimal?>0 {
                if balance < UpdateAccount.amount * -1 {
                    return error("Insufficient funds");
                }
                else {
                    sql:ParameterizedQuery query = `UPDATE accounts SET balance = ${balance + UpdateAccount.amount} WHERE account_id = ${account_id}`;
                    sql:ExecutionResult|error result = dbClient->execute(query);
                    if result is error {
                        return error("Invalid Account Id");
                    }
                    return {message: "Withdrawal successful"};
                }
            }

            else {
                sql:ParameterizedQuery query = `UPDATE accounts SET balance = ${balance + UpdateAccount.amount} WHERE account_id = ${account_id}`;
                sql:ExecutionResult|error result = dbClient->execute(query);
                if result is error {
                    return error("Invalid Account Id");
                }
                return {message: "Deposit successful"};
            }
        }
        if UpdateAccount.hasKey("currency") {
            sql:ParameterizedQuery query = `UPDATE accounts SET currency = ${UpdateAccount.currency} WHERE account_id = ${account_id}`;
            sql:ExecutionResult|error result = dbClient->execute(query);
            if result is error {
                return error("Invalid Account Id");
            }
        }
        return {message: "Account updated successfully"};

    };

    resource function post users(@http:Payload json customerDetails) returns User|error {

        string customer_id = uuid:createType1AsString();
        User user = {
            customer_id: customer_id,
            name: string:'join(" ", check customerDetails.first_name, check customerDetails.last_name),
            email: check customerDetails.email,
            phone: check customerDetails.phone,
            address: check customerDetails.address,
            social_security_number: check customerDetails.social_security_number
        };

        sql:ParameterizedQuery query = `INSERT INTO user_details (customer_id, name, email, phone, address, social_security_number) VALUES (${user.customer_id}, ${user.name}, ${user.email}, ${user.phone}, ${user.address}, ${user.social_security_number})`;
        sql:ExecutionResult|error result = dbClient->execute(query);
        if result is error {
            log:printError("Error executing SQL query", err = result.toString());
            return error("Invalid User details");
        }
        return user;
    }

    resource function put users/[string customer_id](UpdateUser customerDetails) returns User|error {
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
            sql:ParameterizedQuery nameQuery = `SELECT name FROM user_details WHERE customer_id = ${customer_id}`;
            string name = check dbClient->queryRow(nameQuery, string);
            string lastName = regex:split(name, " ")[1];
            string firstName = customerDetails.first_name ?: "";
            string updatedName = string:'join(" ", firstName, lastName);
            updateQuery = sql:queryConcat(updateQuery, `name = ${updatedName}`);
            keyCount = keyCount + 1;
            if updateFieldCount > keyCount {
                updateQuery = sql:queryConcat(updateQuery, `, `);
            }
        }
        if customerDetails.hasKey("last_name") {
            sql:ParameterizedQuery nameQuery = `SELECT name FROM user_details WHERE customer_id = ${customer_id}`;
            string name = check dbClient->queryRow(nameQuery, string);
            string firstName = regex:split(name, " ")[0];
            string lastName = customerDetails.last_name ?: "";
            string updatedName = string:'join(" ", firstName, lastName);
            updateQuery = sql:queryConcat(updateQuery, `name = ${updatedName}`);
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
        if customerDetails.hasKey("phone") {
            updateQuery = sql:queryConcat(updateQuery, `phone = ${customerDetails.phone}`);
            keyCount = keyCount + 1;
            if updateFieldCount > keyCount {
                updateQuery = sql:queryConcat(updateQuery, `, `);
            }
        }

        updateQuery = sql:queryConcat(`UPDATE user_details SET `, updateQuery, ` WHERE customer_id = ${customer_id}`);

        var result = dbClient->execute(updateQuery);
        if result is error {
            log:printError("Error executing SQL query", err = result.toString());
            return error("Failed to update customer");
        }

        sql:ParameterizedQuery selectQuery = `SELECT * FROM user_details WHERE customer_id = ${customer_id}`;
        User user = check dbClient->queryRow(selectQuery);
        return user;

    }

    resource function delete users/[string customer_id]() returns json|error {
        sql:ParameterizedQuery query = `DELETE FROM user_details WHERE customer_id = ${customer_id}`;
        sql:ExecutionResult|error result = dbClient->execute(query);
        if result is error {
            return error("Invalid User Id");
        }
        return {status: http:STATUS_NO_CONTENT};

    }

    resource function get credit_rating(string user_id) returns json|error {
        int credit_score = check random:createIntInRange(599, 601);
        sql:ParameterizedQuery query = `SELECT * FROM credit_rating WHERE user_id = ${user_id}`;
        CreditRating|error creditRatingOld = dbClient->queryRow(query, CreditRating);

        if creditRatingOld is error {
            log:printError("Error querying credit rating", err = creditRatingOld.toString());
            sql:ParameterizedQuery insertQuery = `INSERT INTO credit_rating (user_id, credit_score) VALUES (${user_id}, ${credit_score})`;
            _ = check dbClient->execute(insertQuery);
        } else {
            credit_score = creditRatingOld.credit_score;
        }

        sql:ParameterizedQuery requestQuery = `SELECT credit_limit FROM requests WHERE customer_id = ${user_id} AND status = "PENDING"`;
        int|error requestResult = dbClient->queryRow(requestQuery);
        if requestResult is error {
            log:printError("Error querying requests", err = requestResult.toString());
            return error("Invalid User Id");
        }
        int requested_credit_limit = requestResult;

        string credit_rating;

        if credit_score < 600 {
            credit_rating = "Poor";
        } else {
            credit_rating = "Good";
        }

        // update credit limit table
        sql:ParameterizedQuery updateCreditLimitQuery = `UPDATE credit_rating SET credit_rating = ${credit_rating}, credit_limit=${requested_credit_limit} WHERE user_id = ${user_id}`;
        _ = check dbClient->execute(updateCreditLimitQuery);

        sql:ParameterizedQuery updateQuery = `UPDATE requests SET credit_rating = ${credit_rating}, credit_score=${credit_score} WHERE customer_id = ${user_id} and status="PENDING"`;
        sql:ExecutionResult|error result = dbClient->execute(updateQuery);
        if result is error {
            log:printError("Error updating credit rating", err = result.toString());
            return error("Invalid User Id");
        }
        sql:ParameterizedQuery getQuery = `SELECT * FROM credit_rating WHERE user_id = ${user_id}`;
        CreditRating|error creditRating = dbClient->queryRow(getQuery, CreditRating);

        return (check creditRating).toJson();
    }

    resource function post cc/auth(@http:Payload json creditCardDetailsRequest) returns json|error {
        string merchantIdFromRequest = (check creditCardDetailsRequest.merchant_id).toString();

        string cardNumber = (check creditCardDetailsRequest.credit_card_number).toString();
        sql:ParameterizedQuery query = `SELECT * FROM credit_card_authorization_details WHERE credit_card_number = ${cardNumber}`;
        CreditCardAuthDetails|error creditCardAuthDetails = dbClient->queryRow(query);
        if creditCardAuthDetails is error {
            json|error response = {
                "status": "declined",
                "message": "Transaction declined.",
                "reason": "Invalid credit card details or merchant Id."
            };
            return response;

        }
        json message = {};
        if creditCardAuthDetails.status == "approved" {
            message = {
                "message": "Transaction approved successfully."
            };
        }
        if creditCardAuthDetails.status == "declined" {
            string merchantEmail = check getMerchantEmail(merchantIdFromRequest);
            message = {
                "message": "Transaction declined. Insufficient funds.",
                "email": merchantEmail
            };
        }
        json|error response = creditCardAuthDetails.toJson().mergeJson(message);
        return response;
    }

}

function getMerchantEmail(string merchantId) returns string|error {
    sql:ParameterizedQuery query = `SELECT email FROM credit_card_details WHERE merchant_id = ${merchantId}`;
    string|error email = dbClient->queryRow(query, string);
    if email is error {
        return error("Invalid merchant Id");
    }
    return email;
}
