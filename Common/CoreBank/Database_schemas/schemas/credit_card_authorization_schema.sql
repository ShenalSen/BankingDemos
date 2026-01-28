-- Create Credit Card Authorization Table
CREATE TABLE credit_card_authorization_details (
    credit_card_number VARCHAR(36) PRIMARY KEY,
    transaction_id VARCHAR(36),
    status VARCHAR(20),
    authorization_code VARCHAR(50),
    reason TEXT
);
