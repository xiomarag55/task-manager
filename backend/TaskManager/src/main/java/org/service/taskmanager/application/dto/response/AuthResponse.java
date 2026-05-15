package org.service.taskmanager.application.dto.response;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
public class AuthResponse {

    private String token;
    private final String tokenType = "Bearer";
    private UUID userId;
    private String username;
    private String email;

    public AuthResponse(String token, UUID userId, String username, String email) {
        this.token = token;
        this.userId = userId;
        this.username = username;
        this.email = email;
    }
}
