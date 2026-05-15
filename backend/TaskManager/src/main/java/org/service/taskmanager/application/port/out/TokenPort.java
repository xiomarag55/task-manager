package org.service.taskmanager.application.port.out;

public interface TokenPort {
    String generateToken(String userId, String email);
    boolean isTokenValid(String token);
    String extractEmail(String token);
    String extractUserId(String token);
}
