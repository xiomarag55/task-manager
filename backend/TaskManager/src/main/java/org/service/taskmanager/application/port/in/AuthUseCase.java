package org.service.taskmanager.application.port.in;

import org.service.taskmanager.application.dto.request.LoginRequest;
import org.service.taskmanager.application.dto.request.RegisterRequest;
import org.service.taskmanager.application.dto.response.AuthResponse;
import org.service.taskmanager.application.dto.response.UserResponse;

public interface AuthUseCase {
    UserResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
}
