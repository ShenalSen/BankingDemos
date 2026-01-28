type User record {
    string customer_id;
    string name;
    string email;
    string phone;
    string address;
    string social_security_number;
};

public type CreditCardAuthDetails record {
    string credit_card_number;
    string transaction_id;
    string status;
    string? authorization_code;
    string? reason;
};

public type CreditRating record {
    string user_id;
    int credit_score;
    string credit_rating;
    int credit_limit;
    int outstanding_balance;
    int available_credit;
    string? credit_history;
    int? open_accounts;
    int? total_accounts;
    int? late_payments;
    int? derogatory_marks;
    int? recent_credit_inquiries;
    int? public_records;
};

public type UpdateUser record {
    string first_name?;
    string last_name?;
    string email?;
    string phone?;
    string address?;
    string social_security_number?;
};

public type Account record {
    string account_id;
    string customer_id;
    string account_type;
    decimal balance;
    string currency;
    string created_at;
};

public type InputAccount record {
    string account_type;
    decimal initial_deposit;
    string currency;
    string customer_id;
};

type UpdateAccount record {
    string account_type?;
    decimal amount?;
    string currency?;

};
