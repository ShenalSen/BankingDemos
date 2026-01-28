CREATE TABLE accounts (
    account_id VARCHAR(36) PRIMARY KEY,
    customer_id VARCHAR(36),
    account_type VARCHAR(20),
    balance DECIMAL(10, 2),
    currency VARCHAR(5),
    status VARCHAR(20),
    created_at VARCHAR(30)
);
