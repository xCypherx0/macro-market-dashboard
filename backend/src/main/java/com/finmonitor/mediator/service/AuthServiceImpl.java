package com.finmonitor.mediator.service;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

import com.finmonitor.control.dto.AuthResponse;
import com.finmonitor.control.dto.LoginRequest;
import com.finmonitor.entity.model.User;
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
            "Basic " + Base64.getEncoder().encodeToString(
                (request.email() + ":" + request.password()).getBytes(StandardCharsets.UTF_8)
            )
        );
    }
}
