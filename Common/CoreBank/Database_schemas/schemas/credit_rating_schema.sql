-- Create Credit Rating Table
CREATE TABLE credit_rating (
    user_id VARCHAR(36),
    credit_score INT,
    credit_rating VARCHAR(20),
    credit_limit INT,
    outstanding_balance INT,
    available_credit INT,
    credit_history TEXT,
    open_accounts INT,
    total_accounts INT,
    late_payments INT,
    derogatory_marks INT,
    recent_credit_inquiries INT,
    public_records INT,
    PRIMARY KEY (user_id)
);
