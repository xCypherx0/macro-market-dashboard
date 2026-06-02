package com.finmonitor.mediator.api;

import com.finmonitor.control.dto.AuthResponse;
import com.finmonitor.control.dto.LoginRequest;
import com.finmonitor.control.dto.RegisterRequest;

public interface IAuthService {

    AuthResponse login(LoginRequest request);

    AuthResponse register(RegisterRequest request);
}
