ARG MODIFY_APIM_VERSION=4.4.0
ARG MODIFY_JAVA_DOCKER_IMAGE=openjdk:21-jdk
# Pull WSO2 APIM and MI base images to copy them to the final image
FROM wso2/wso2am:${MODIFY_APIM_VERSION} AS wso2api

# Base stage for building Ballerina services
FROM ubuntu:latest AS bal-stage

# For ARM architecture, use the ARM version of Ballerina
# ARG MODIFY_BALLERINA_DOWNLOAD_URL=https://github.com/ballerina-platform/ballerina-distribution/releases/download/v2201.12.2/ballerina-2201.12.2-swan-lake-linux-arm-x64.deb
# For x86_64 architecture, use the x86_64 version of Ballerina
ARG MODIFY_BALLERINA_DOWNLOAD_URL=https://github.com/ballerina-platform/ballerina-distribution/releases/download/v2201.12.2/ballerina-2201.12.2-swan-lake-linux-x64.deb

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
COPY Common/CRM/ /app/Common/CRM/
COPY Common/Config.toml /app/Common/Config.toml

FROM ${MODIFY_JAVA_DOCKER_IMAGE}

# Build all Ballerina services
RUN cd /app/Common/CRM && bal build

# Final stage
FROM ubuntu:latest

ARG MODIFY_JAVA_VERSION=openjdk-21-jdk

# For ARM architecture, use the ARM version of Java
# ARG MODIFY_JAVA_HOME=/usr/lib/jvm/java-21-openjdk-arm64
# For x86_64 architecture, use the x86_64 version of Java
ARG MODIFY_JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64

# Install Java, MySQL, and other necessary dependencies
RUN apt-get update && apt-get install -y \
    ${MODIFY_JAVA_VERSION} \
    mysql-server \
    unzip \
    && apt-get clean

# Set Java home environment variable early in the final stage
ENV JAVA_HOME=${MODIFY_JAVA_HOME}
ENV PATH="${JAVA_HOME}/bin:${PATH}"

# Copy built Ballerina services from the build stage
COPY --from=bal-stage /app/Common/ /app/Common/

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

# Copy WSO2 APIM from the base images
COPY --from=wso2api /home/wso2carbon/wso2am-* /home/wso2carbon/wso2am

# Copy built Ballerina services from the build stage
COPY --from=bal-stage /app/Common/ /home/wso2/Common/

# Update the offset in API Manager deployment.toml (for avoiding port conflicts)
RUN sed -i "s/#offset=0/offset=3/" /home/wso2carbon/wso2am/repository/conf/deployment.toml

# Copy schema and data SQL files to the image
COPY Common/CRM/Database_schemas/schemas/ /app/schemas/
COPY Common/CRM/Database_schemas/data/ /app/data/

# Copy the shell scripts to update configuration files dynamically
COPY Usecase_4_CustomerAPI/SingleDockerImage/update_config.sh /app/update_config.sh
RUN chmod +x /app/update_config.sh

# Copy the shell script to start services
COPY Usecase_4_CustomerAPI/SingleDockerImage/start_services.sh /home/wso2/start_services.sh
RUN chmod +x /home/wso2/start_services.sh

# Database initialization script
COPY Usecase_4_CustomerAPI/SingleDockerImage/init_db.sh /home/wso2/init_db.sh
RUN chmod +x /home/wso2/init_db.sh

# Expose required ports
EXPOSE 9092 3306 8080 9446 8246 8283

# Start the services and initialize the database
CMD service mysql start && \
     /app/update_config.sh && \
     /home/wso2/init_db.sh && \
     /home/wso2/start_services.sh
