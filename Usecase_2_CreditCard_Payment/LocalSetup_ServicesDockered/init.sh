#!/bin/bash

# Wait for MySQL to be ready
until mysqladmin ping -h "localhost" --silent; do
    echo "Waiting for MySQL to start..."
    sleep 2
done

# Initialize the database and user with specified credentials
mysql -u root -p"${MYSQL_ROOT_PASSWORD}" <<EOF
CREATE DATABASE IF NOT EXISTS ${MYSQL_DATABASE};
CREATE USER IF NOT EXISTS '${MYSQL_USER}'@'%' IDENTIFIED BY '${MYSQL_PASSWORD}';
GRANT ALL PRIVILEGES ON ${MYSQL_DATABASE}.* TO '${MYSQL_USER}'@'%';
FLUSH PRIVILEGES;
EOF

# Execute schema files
for schema_file in /docker-entrypoint-initdb.d/schemas/*.sql; do
    echo "Executing schema file: $schema_file"
    mysql -u"${MYSQL_USER}" -p"${MYSQL_PASSWORD}" "${MYSQL_DATABASE}" < "$schema_file"
done

# Execute data files
for data_file in /docker-entrypoint-initdb.d/data/*.sql; do
    echo "Executing data file: $data_file"
    mysql -u"${MYSQL_USER}" -p"${MYSQL_PASSWORD}" "${MYSQL_DATABASE}" < "$data_file"
done

echo "Database initialization complete."
