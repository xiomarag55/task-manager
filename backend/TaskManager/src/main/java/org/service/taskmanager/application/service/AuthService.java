package org.service.taskmanager.application.service;

import lombok.RequiredArgsConstructor;
import org.service.taskmanager.application.dto.request.LoginRequest;
import org.service.taskmanager.application.dto.request.RegisterRequest;
import org.service.taskmanager.application.dto.response.AuthResponse;
import org.service.taskmanager.application.dto.response.UserResponse;
import org.service.taskmanager.application.port.in.AuthUseCase;
import org.service.taskmanager.application.port.out.TokenPort;
import org.service.taskmanager.application.port.out.UserRepositoryPort;
import org.service.taskmanager.domain.exception.InvalidCredentialsException;
import org.service.taskmanager.domain.exception.UserAlreadyExistsException;
import org.service.taskmanager.domain.model.User;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService implements AuthUseCase {

    private final UserRepositoryPort userRepositoryPort;
    private final PasswordEncoder passwordEncoder;
    private final TokenPort tokenPort;

    @Override
    public UserResponse register(RegisterRequest request) {
        if (userRepositoryPort.existsByEmail(request.getEmail())) {
            throw new UserAlreadyExistsException("Email already registered: " + request.getEmail());
        }
        if (userRepositoryPort.existsByUsername(request.getUsername())) {
            throw new UserAlreadyExistsException("Username already taken: " + request.getUsername());
        }

        User user = new User();
        user.setId(UUID.randomUUID());
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setCreatedAt(LocalDateTime.now());

        User saved = userRepositoryPort.save(user);
        return new UserResponse(saved.getId(), saved.getUsername(), saved.getEmail(), saved.getCreatedAt());
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        User user = userRepositoryPort.findByEmail(request.getEmail())
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid email or password");
        }

        String token = tokenPort.generateToken(user.getId().toString(), user.getEmail());
        return new AuthResponse(token, user.getId(), user.getUsername(), user.getEmail());
    }
}
