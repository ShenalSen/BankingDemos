-- Create the table for transactions
CREATE TABLE fraud_details (
    merchant_id VARCHAR(50),
    credit_card_number VARCHAR(36) NOT NULL,
    transaction_id VARCHAR(50) PRIMARY KEY,
    status VARCHAR(20),
    score DECIMAL(5,2),
    reason VARCHAR(255) DEFAULT NULL
);
