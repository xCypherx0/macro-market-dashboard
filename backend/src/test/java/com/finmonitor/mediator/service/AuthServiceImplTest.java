package com.finmonitor.mediator.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Optional;

import com.finmonitor.control.dto.LoginRequest;
import com.finmonitor.entity.model.User;
import com.finmonitor.entity.model.UserRole;
import com.finmonitor.foundation.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AuthServiceImpl authService;

    @Test
    void shouldReturnAuthResponseForValidCredentials() {
        LoginRequest request = new LoginRequest("analyst@example.com", "1111");
        User user = new User("analyst@example.com", "encoded-password", "Market Analyst", UserRole.ROLE_USER);
        ReflectionTestUtils.setField(user, "id", 7L);

        when(userRepository.findByEmail("analyst@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("1111", "encoded-password")).thenReturn(true);

        var response = authService.login(request);

        String expectedToken = "Basic " + Base64.getEncoder()
            .encodeToString("analyst@example.com:1111".getBytes(StandardCharsets.UTF_8));

        assertThat(response.userId()).isEqualTo(7L);
        assertThat(response.email()).isEqualTo("analyst@example.com");
        assertThat(response.displayName()).isEqualTo("Market Analyst");
        assertThat(response.role()).isEqualTo("ROLE_USER");
        assertThat(response.accessToken()).isEqualTo(expectedToken);
    }

    @Test
    void shouldRejectUnknownUser() {
        LoginRequest request = new LoginRequest("missing@example.com", "1111");

        when(userRepository.findByEmail("missing@example.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> authService.login(request))
            .isInstanceOf(ResponseStatusException.class)
            .extracting("statusCode")
            .isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void shouldRejectInvalidPassword() {
        LoginRequest request = new LoginRequest("analyst@example.com", "bad-password");
        User user = new User("analyst@example.com", "encoded-password", "Market Analyst", UserRole.ROLE_USER);

        when(userRepository.findByEmail("analyst@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("bad-password", "encoded-password")).thenReturn(false);

        assertThatThrownBy(() -> authService.login(request))
            .isInstanceOf(ResponseStatusException.class)
            .extracting("statusCode")
            .isEqualTo(HttpStatus.UNAUTHORIZED);
    }
}
