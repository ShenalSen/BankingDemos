INSERT INTO fraud_details (merchant_id, credit_card_number, transaction_id, status, score, reason)
VALUES
    ('MERCHANT123', '1234-5678-9012-3456', '123456789', 'approved', 95.5, NULL),
    ('MERCHANT789', '1234-5678-9012-3457', '123456780', 'approved', 90.5, NULL),
    ('MERCHANT678', '1234-5678-9012-3458', '987654321', 'declined', 72.8, 'Unusual spending pattern');
