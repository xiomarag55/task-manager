package org.service.taskmanager.application.port.out;

import org.service.taskmanager.domain.model.User;

import java.util.Optional;
import java.util.UUID;

public interface UserRepositoryPort {
    User save(User user);
    Optional<User> findByEmail(String email);
    Optional<User> findByUsername(String username);
    Optional<User> findById(UUID id);
    boolean existsByEmail(String email);
    boolean existsByUsername(String username);
}
