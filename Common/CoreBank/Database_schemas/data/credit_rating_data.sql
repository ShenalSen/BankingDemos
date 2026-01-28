-- Insert data into Credit Rating Table
INSERT INTO credit_rating (user_id, credit_score, credit_rating, credit_limit, outstanding_balance, available_credit) VALUES
('1234567890', 720, 'Good', 10000, 2500, 7500);

INSERT INTO credit_rating (user_id, credit_score, credit_rating, credit_limit, outstanding_balance, available_credit,credit_history,open_accounts,total_accounts,late_payments,derogatory_marks,recent_credit_inquiries,public_records) VALUES
('1234567891', 590, 'Poor', 8000, 7000, 1000,"Late payments for the past year",1,4,5,1,3,1);