-- Create Credit Card Requests Table
CREATE TABLE requests (
    application_id VARCHAR(36) PRIMARY KEY,
    customer_id VARCHAR(36),
    status VARCHAR(20),
    message VARCHAR(255),
    name VARCHAR(100),
    social_security_number VARCHAR(20),
    email VARCHAR(100),
    phone VARCHAR(15),
    address VARCHAR(255),
    credit_limit INT,
    approved_credit_limit INT,
    annual_income INT,
    employment_status VARCHAR(20),
    credit_score INT,
    credit_rating VARCHAR(20),
    workflow_status TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
