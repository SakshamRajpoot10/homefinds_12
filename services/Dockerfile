# Multi-stage build for any HomeFinds Java 21 Spring Boot 3 microservice
FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app
COPY . .
ARG SERVICE_NAME=cloud-app
RUN chmod +x mvnw && ./mvnw -pl ${SERVICE_NAME} -am clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
ARG SERVICE_NAME=cloud-app
COPY --from=build /app/${SERVICE_NAME}/target/*-exec.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
