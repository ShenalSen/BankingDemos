-- Create Application Details Table
CREATE TABLE applications (
    reference_number VARCHAR(36) PRIMARY KEY,
    applicant_name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    social_security_number VARCHAR(20) NOT NULL,
    credit_score INT NOT NULL,
    credit_history VARCHAR(50),
    credit_utilization VARCHAR(20),
    credit_accounts INT,
    late_payments INT,
    collections INT,
    public_records INT
);

