package com.finmonitor.mediator.api;

import com.finmonitor.control.dto.AuthResponse;
import com.finmonitor.control.dto.LoginRequest;

public interface IAuthService {

    AuthResponse login(LoginRequest request);
}
