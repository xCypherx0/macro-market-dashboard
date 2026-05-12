package com.finmonitor.config;

import com.finmonitor.entity.model.User;
import com.finmonitor.entity.model.UserRole;
import com.finmonitor.foundation.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@ConditionalOnProperty(name = "app.bootstrap-users", havingValue = "true")
public class BootstrapUsersInitializer {

    @Bean
    CommandLineRunner bootstrapUsers(
        UserRepository userRepository,
        PasswordEncoder passwordEncoder,
        @Value("${app.analyst-email}") String analystEmail,
        @Value("${app.analyst-password}") String analystPassword,
        @Value("${app.analyst-display-name}") String analystDisplayName,
        @Value("${app.admin-email}") String adminEmail,
        @Value("${app.admin-password}") String adminPassword,
        @Value("${app.admin-display-name}") String adminDisplayName
    ) {
        return args -> {
            createUserIfMissing(
                userRepository,
                passwordEncoder,
                analystEmail,
                analystPassword,
                analystDisplayName,
                UserRole.ROLE_USER
            );
            createUserIfMissing(
                userRepository,
                passwordEncoder,
                adminEmail,
                adminPassword,
                adminDisplayName,
                UserRole.ROLE_ADMIN
            );
        };
    }

    private void createUserIfMissing(
        UserRepository userRepository,
        PasswordEncoder passwordEncoder,
        String email,
        String password,
        String displayName,
        UserRole role
    ) {
        if (userRepository.findByEmail(email).isPresent()) {
            return;
        }

        userRepository.save(new User(email, passwordEncoder.encode(password), displayName, role));
    }
}
