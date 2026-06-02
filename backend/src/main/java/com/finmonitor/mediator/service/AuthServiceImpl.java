package com.finmonitor.mediator.service;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

import com.finmonitor.control.dto.AuthResponse;
import com.finmonitor.control.dto.LoginRequest;
import com.finmonitor.control.dto.RegisterRequest;
import com.finmonitor.entity.model.User;
import com.finmonitor.entity.model.UserRole;
import com.finmonitor.foundation.repository.UserRepository;
import com.finmonitor.mediator.api.IAuthService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthServiceImpl implements IAuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        return new AuthResponse(
            user.getId(),
            user.getEmail(),
            user.getDisplayName(),
            user.getRole().name(),
            buildAccessToken(request.email(), request.password())
        );
    }

    @Override
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        String normalizedDisplayName = request.displayName().trim();

        if (userRepository.findByEmail(normalizedEmail).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }

        User user = userRepository.save(new User(
            normalizedEmail,
            passwordEncoder.encode(request.password()),
            normalizedDisplayName,
            UserRole.ROLE_USER
        ));

        return new AuthResponse(
            user.getId(),
            normalizedEmail,
            normalizedDisplayName,
            user.getRole().name(),
            buildAccessToken(normalizedEmail, request.password())
        );
    }

    private String buildAccessToken(String email, String password) {
        return "Basic " + Base64.getEncoder().encodeToString(
            (email + ":" + password).getBytes(StandardCharsets.UTF_8)
        );
    }
}
