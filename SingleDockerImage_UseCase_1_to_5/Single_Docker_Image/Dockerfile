ARG MODIFY_APIM_VERSION=4.4.0
ARG MODIFY_MI_VERSION=4.4.0
ARG MODIFY_JAVA_DOCKER_IMAGE=openjdk:21-jdk
# Pull WSO2 APIM and MI base images to copy them to the final image
FROM wso2/wso2am:${MODIFY_APIM_VERSION} AS wso2api
FROM wso2/wso2mi:${MODIFY_MI_VERSION} AS wso2mi

# Base stage for building Ballerina services
FROM ubuntu:latest AS bal-stage

# For ARM architecture, use the ARM version of Ballerina
# ARG MODIFY_BALLERINA_DOWNLOAD_URL=https://github.com/ballerina-platform/ballerina-distribution/releases/download/v2201.12.2/ballerina-2201.12.2-swan-lake-linux-arm-x64.deb
# For x86_64 architecture, use the x86_64 version of Ballerina
ARG MODIFY_BALLERINA_DOWNLOAD_URL=https://github.com/ballerina-platform/ballerina-distribution/releases/download/v2201.12.2/ballerina-2201.12.2-swan-lake-linux-x64.deb

ARG MODIFY_JAVA_VERSION=openjdk-21-jdk

# # Install Java, MySQL, and other necessary dependencies
RUN apt-get update && apt-get install -y \
    ${MODIFY_JAVA_VERSION} \
    maven \
    wget \
    && apt-get clean

# Set the working directory
WORKDIR /app/Common

# Install curl to download Ballerina
RUN apt-get update && apt-get install -y curl && apt-get clean

# Download Ballerina using curl
RUN curl -L -o ballerina.deb ${MODIFY_BALLERINA_DOWNLOAD_URL} \
    && dpkg -i ballerina.deb

# Add Ballerina to PATH
ENV PATH="/usr/lib/ballerina/bin:${PATH}"

# Copy backend services into the build environment
COPY Common/BusinessRulesEngine/ /app/Common/BusinessRulesEngine/
COPY Common/CIB_CreditInformationBureau/ /app/Common/CIB/
COPY Common/CMS_CreditCardManagementSystem/ /app/Common/CMS/
COPY Common/CoreBank/ /app/Common/CoreBank/
COPY Common/CreditCardRequestStatusWorkFlowEngine/ /app/Common/WorkflowEngine/
COPY Common/CRM/ /app/Common/CRM/
COPY Common/DigitalWallet/ /app/Common/DigitalWallet/
COPY Common/FRM_FraudRiskManagementService /app/Common/FRM/
COPY Common/Config.toml /app/Common/Config.toml

# Build all Ballerina services
RUN cd /app/Common/BusinessRulesEngine && bal build
RUN cd /app/Common/CIB && bal build
RUN cd /app/Common/CMS && bal build
RUN cd /app/Common/CoreBank && bal build
RUN cd /app/Common/FRM && bal build
RUN cd /app/Common/CRM && bal build

# Build the Spring Boot Workflow Engine application
RUN cd /app/Common/WorkflowEngine && mvn clean package -DskipTests

# Build Integration Projects to generate CAR files
COPY Usecase_1_CreditCard_Request_and_approval/version_1/Integration_Project/CreditCardRequestAndApproval /app/Integration_Projects/Usecase_1_v1/
COPY Usecase_1_CreditCard_Request_and_approval/version_2/Integration_Project/CreditCardRequest /app/Integration_Projects/Usecase_1_v2/
COPY Usecase_2_CreditCard_Payment/Integration_Project/CreditCardPayment /app/Integration_Projects/Usecase_2/
COPY Usecase_3_CreditCard_Status_tracking/Integration_Project/CreditCardStatusTracking /app/Integration_Projects/Usecase_3/

# Build all Integration Projects
RUN cd /app/Integration_Projects/Usecase_1_v1 && mvn clean install -DskipTests
RUN cd /app/Integration_Projects/Usecase_1_v2 && mvn clean install -DskipTests
RUN cd /app/Integration_Projects/Usecase_2 && mvn clean install -DskipTests
RUN cd /app/Integration_Projects/Usecase_3 && mvn clean install -DskipTests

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

# For ARM architecture, use the ARM version of Java
# ARG MODIFY_JAVA_HOME=/usr/lib/jvm/java-21-openjdk-arm64
# For x86_64 architecture, use the x86_64 version of Java
ARG MODIFY_JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64

# Install Java, MySQL, and other necessary dependencies
RUN apt-get update && apt-get install -y \
    ${MODIFY_JAVA_VERSION} \
    mysql-server \
    unzip \
    maven \
    wget \
    curl \
    xmlstarlet \
    golang-go \
    && apt-get clean 

# Set Java home
ENV JAVA_HOME=${MODIFY_JAVA_HOME}
ENV PATH="${JAVA_HOME}/bin:${PATH}"

# Install Node
RUN curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs

# Copy built Ballerina services from the build stage
COPY --from=bal-stage /app/Common/ /app/Common/

# Copy Go service and configuration
COPY --from=go-build /app/Common /app/Common/

# Copy Ballerina from bal-stage
COPY --from=bal-stage /usr/lib/ballerina /usr/lib/ballerina

# Add Ballerina to PATH
ENV PATH="/usr/lib/ballerina/bin:${PATH}"

# Set environment variables for MySQL to match the separate container configuration
ENV MYSQL_ROOT_PASSWORD=rootpassword
ENV MYSQL_DATABASE=banking_db
ENV MYSQL_USER=bank_user
ENV MYSQL_PASSWORD=bank_password

# Modify MySQL configuration to allow external connections
RUN sed -i "s/bind-address.*/bind-address = 0.0.0.0/" /etc/mysql/mysql.conf.d/mysqld.cnf

# Set working directory for MI and services
WORKDIR /home/wso2

# Copy WSO2 APIM and MI from the base images
COPY --from=wso2api /home/wso2carbon/wso2am-* /home/wso2carbon/wso2am
COPY --from=wso2mi  /home/wso2carbon/wso2mi-* /home/wso2carbon/wso2mi

# Copy built Ballerina services from the build stage
COPY --from=bal-stage /app/Common/ /home/wso2/Common/

# Copy build go service from the build stage
COPY --from=go-build /app/Common /home/wso2/Common/

# Update the offset in API Manager deployment.toml (for avoiding port conflicts)
RUN sed -i "s/#offset=0/offset=3/" /home/wso2carbon/wso2am/repository/conf/deployment.toml

# Enable publish to service catalog in MI server
RUN sed -i "s/# \[\[service_catalog\]\]/[[service_catalog]]/" \
    /home/wso2carbon/wso2mi/conf/deployment.toml && \
    sed -i "/\[\[service_catalog\]\]/,/^\s*$/ {s|# apim_host = \"https://localhost:9443\"|apim_host = \"https://localhost:9446\"|}" \
    /home/wso2carbon/wso2mi/conf/deployment.toml && \
    sed -i "/\[\[service_catalog\]\]/,/^\s*$/ {s|# enable = true|enable = true|}" \
    /home/wso2carbon/wso2mi/conf/deployment.toml && \
    sed -i "/\[\[service_catalog\]\]/,/^\s*$/ {s|# username = \"admin\"|username = \"admin\"|}" \
    /home/wso2carbon/wso2mi/conf/deployment.toml && \
    sed -i "/\[\[service_catalog\]\]/,/^\s*$/ {s|# password = \"admin\"|password = \"admin\"|}" \
    /home/wso2carbon/wso2mi/conf/deployment.toml

# Copy MI CAR file to the correct location in MI server
COPY --from=bal-stage /app/Integration_Projects/Usecase_1_v1/target/credit_card_request_and_approval_1.0.0_SNAPSHOT.car \
    /home/wso2carbon/wso2mi/repository/deployment/server/carbonapps/
COPY --from=bal-stage /app/Integration_Projects/Usecase_1_v2/target/credit_card_request_1.0.0-SNAPSHOT.car \
    /home/wso2carbon/wso2mi/repository/deployment/server/carbonapps/
COPY --from=bal-stage /app/Integration_Projects/Usecase_2/target/credit_card_payment_1.0.0-SNAPSHOT.car \
    /home/wso2carbon/wso2mi/repository/deployment/server/carbonapps/
COPY --from=bal-stage /app/Integration_Projects/Usecase_3/target/credit_card_status_tracking_1.0.0-SNAPSHOT.car \
    /home/wso2carbon/wso2mi/repository/deployment/server/carbonapps/

# Copy schema and data SQL files to the image
COPY Common/CIB_CreditInformationBureau/Database_schemas/schemas/ /app/schemas/
COPY Common/CIB_CreditInformationBureau/Database_schemas/data/ /app/data/
COPY Common/CMS_CreditCardManagementSystem/Database_schemas/schemas/ /app/schemas/
COPY Common/CMS_CreditCardManagementSystem/Database_schemas/data/ /app/data/
COPY Common/CoreBank/Database_schemas/schemas/ /app/schemas/
COPY Common/CoreBank/Database_schemas/data/ /app/data/
COPY Common/CRM/Database_schemas/schemas/ /app/schemas/
COPY Common/CRM/Database_schemas/data/ /app/data/
COPY Common/FRM_FraudRiskManagementService/Database_schemas/schemas/ /app/schemas/
COPY Common/FRM_FraudRiskManagementService/Database_schemas/data/ /app/data/

# Copy UI code
COPY SingleDockerImage_UseCase_1_to_5/Bank_Application /app/Bank_Application

# Install dependencies
RUN cd /app/Bank_Application && npm install

# Copy the shell scripts to update configuration files dynamically
COPY SingleDockerImage_UseCase_1_to_5/Single_Docker_Image/update_config.sh /app/update_config.sh
RUN chmod +x /app/update_config.sh

# Database initialization script
COPY SingleDockerImage_UseCase_1_to_5/Single_Docker_Image/init_db.sh /home/wso2/init_db.sh
RUN chmod +x /home/wso2/init_db.sh

# Copy the shell script to start services
COPY SingleDockerImage_UseCase_1_to_5/Single_Docker_Image/start_services.sh /home/wso2/start_services.sh
RUN chmod +x /home/wso2/start_services.sh

# Copy the shell script to create application and generate keys 
COPY SingleDockerImage_UseCase_1_to_5/Single_Docker_Image/make_application.sh /home/wso2/make_application.sh
RUN chmod +x /home/wso2/make_application.sh

# Copy the shell script to create roles and users
COPY SingleDockerImage_UseCase_1_to_5/Single_Docker_Image/make_roles_users.sh /home/wso2/make_roles_users.sh
RUN chmod +x /home/wso2/make_roles_users.sh

# Install MailHog
RUN wget --no-verbose -O /usr/local/bin/MailHog https://github.com/mailhog/MailHog/releases/download/v1.0.1/MailHog_linux_amd64 && \
    chmod +x /usr/local/bin/MailHog

# Expose required ports
EXPOSE 9090 9091 9092 9093 9094 9095 9096 8090 8253 8254 8290 9164 3306 9446 8246 8283 1025 8025 5173

# Start the services and initialize the database
CMD ["sh", "-c", "service mysql start && /app/update_config.sh && /home/wso2/init_db.sh && /home/wso2/start_services.sh"]