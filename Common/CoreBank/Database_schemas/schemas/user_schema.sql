-- Create Users Table
CREATE TABLE user_details (
    customer_id VARCHAR(40) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    social_security_number VARCHAR(20) UNIQUE NOT NULL,
    address VARCHAR(255),
    phone VARCHAR(15),
    email VARCHAR(100),
    PRIMARY KEY (customer_id)
);

