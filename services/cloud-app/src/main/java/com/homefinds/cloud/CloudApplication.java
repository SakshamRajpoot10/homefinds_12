package com.homefinds.cloud;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication
@ComponentScan(
        basePackages = "com.homefinds",
        excludeFilters = @ComponentScan.Filter(
                type = FilterType.REGEX,
                pattern = {
                        "com\\.homefinds\\.(auth|marketplace|messaging|ai|admin)\\.config\\.SecurityConfig",
                        "com\\.homefinds\\.(auth|marketplace|messaging|ai|admin)\\..*Application"
                }
        )
)
@EntityScan(basePackages = "com.homefinds")
@EnableJpaRepositories(basePackages = "com.homefinds")
public class CloudApplication {
    public static void main(String[] args) {
        SpringApplication.run(CloudApplication.class, args);
    }
}
