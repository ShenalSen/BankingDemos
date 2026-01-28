-- Insert data into Credit Card Authorization Table
INSERT INTO credit_card_authorization_details (credit_card_number, transaction_id, status, authorization_code, reason) VALUES
('1234-5678-9012-3456', 'TXN123456789','approved', 'AUTH567', NULL),
('1234-5678-9012-3457', 'TXN987654321','declined', NULL, 'Insufficient balance in the account.');