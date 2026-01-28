-- Insert Data into Applications Table
INSERT INTO applications (
    reference_number, applicant_name, date_of_birth, social_security_number,
    credit_score, credit_history, credit_utilization, credit_accounts,
    late_payments, collections, public_records
) VALUES
(
    '9876543210', 'John Doe', '1985-03-15', '123-45-6789',
    720, 'Good', 'Low', 3, 0, 0, 0
),
(
    '9876543211', 'John Smith', '1995-08-15', '123-45-6788',
    570, 'Good', 'High', 2, 1, 0, 0
);