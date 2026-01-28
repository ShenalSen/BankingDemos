-- Insert data into Credit Card Requests Table using correct user data
INSERT INTO requests (
    application_id, status, message, customer_id, name, email, phone,
    social_security_number, address, credit_limit, approved_credit_limit, annual_income,
    employment_status, credit_rating, workflow_status
) VALUES
(
    '505469', 'APPROVED', 'Credit card request is Approved',
    '1234567892', 'Jane Williams', 'janewilliams@email.com', '123-456-7892', '123-45-6787', '456 Oak Avenue, Townsville, USA', 
    12000, 12000, 60000, 'Employed', 'Good', 'CREDIT_LIMIT_APPROVED'
),
(
    '69890', 'APPROVED', 'Credit card request is Approved',
    '1234567893', 'Emily Johnson', 'emilyjohnson@email.com', '123-456-7893', '123-45-6786', '789 Pine Road, Villagetown, USA', 
    10000, 9450, 60000, 'Employed', 'Good', 'CREDIT_LIMIT_APPROVED'
);
