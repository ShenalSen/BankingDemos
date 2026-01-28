ARG MODIFY_APIM_VERSION=4.4.0
ARG MODIFY_JAVA_VERSION=openjdk-21-jdk
# Pull WSO2 APIM base images
FROM wso2/wso2am:${MODIFY_APIM_VERSION} AS wso2api

# Build Go service using official Go image
FROM golang:1.24 AS go-build


WORKDIR /app/Common/DigitalWallet
COPY Common/DigitalWallet/ .
COPY Common/Config.toml .
RUN go mod download

RUN CGO_ENABLED=0 GOOS=linux go build -o docker-gs-ping

WORKDIR /app/Common

# Final image
FROM ubuntu:latest

ARG MODIFY_JAVA_VERSION=openjdk-21-jdk

# For ARM architecture, use the ARM version of Java
# ARG MODIFY_JAVA_HOME=/usr/lib/jvm/java-21-openjdk-arm64
# For x86_64 architecture, use the x86_64 version of Java
ARG MODIFY_JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64

# Install dependencies: Java, MySQL, Go, unzip, curl
RUN apt-get update \
    && apt-get install -y ${MODIFY_JAVA_VERSION} mysql-server golang-go unzip \
    && apt-get clean 

# Set Java home
ENV JAVA_HOME=${MODIFY_JAVA_HOME}
ENV PATH="${JAVA_HOME}/bin:${PATH}"

# Copy Go service and configuration
COPY --from=go-build /app/Common /app/Common/

# Set environment variables for MySQL 
ENV MYSQL_ROOT_PASSWORD=rootpassword
ENV MYSQL_DATABASE=banking_db
ENV MYSQL_USER=bank_user
ENV MYSQL_PASSWORD=bank_password

# Modify MySQL configuration to allow external connections
RUN sed -i "s/bind-address.*/bind-address = 0.0.0.0/" /etc/mysql/mysql.conf.d/mysqld.cnf

# Set working directory for MI and services
WORKDIR /home/wso2

# Copy WSO2 APIM from the base images
COPY --from=wso2api /home/wso2carbon/wso2am-* /home/wso2carbon/wso2am

# Copy build go service from the build stage
COPY --from=go-build /app/Common /home/wso2/Common/

# Update the offset in API Manager deployment.toml (for avoiding port conflicts)
RUN sed -i "s/#offset=0/offset=3/" /home/wso2carbon/wso2am/repository/conf/deployment.toml

# Copy database schemas and data
COPY Common/CoreBank/Database_schemas/schemas/ /app/schemas/
COPY Common/CoreBank/Database_schemas/data/ /app/data/

# Copy and make scripts executable
COPY Usecase_5_AccountsAPI/SingleDockerImage/update_config.sh /app/update_config.sh
RUN chmod +x /app/update_config.sh

COPY Usecase_5_AccountsAPI/SingleDockerImage/init_db.sh    /home/wso2/init_db.sh
RUN chmod +x /home/wso2/init_db.sh

COPY Usecase_5_AccountsAPI/SingleDockerImage/start_services.sh /home/wso2/start_services.sh
RUN chmod +x /home/wso2/start_services.sh

# Expose necessary ports
EXPOSE 3306 9093 9446 8246 8283

# Start MySQL, apply configuration, initialize DB, then run services
CMD ["bash", "-c", "service mysql start && /app/update_config.sh && /home/wso2/init_db.sh && /home/wso2/start_services.sh"]