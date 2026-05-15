package org.service.taskmanager.application.port.out;

import org.service.taskmanager.domain.model.Task;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TaskRepositoryPort {
    Task save(Task task);
    Optional<Task> findByIdAndUserId(UUID taskId, UUID userId);
    Optional<Task> findById(UUID taskId);
    List<Task> findAllByUserId(UUID userId);
    void deleteById(UUID taskId);
    boolean existsByIdAndUserId(UUID taskId, UUID userId);
}
