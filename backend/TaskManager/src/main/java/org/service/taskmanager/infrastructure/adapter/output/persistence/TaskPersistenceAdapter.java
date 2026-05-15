package org.service.taskmanager.infrastructure.adapter.output.persistence;

import lombok.RequiredArgsConstructor;
import org.service.taskmanager.application.port.out.TaskRepositoryPort;
import org.service.taskmanager.domain.model.Task;
import org.service.taskmanager.infrastructure.adapter.output.persistence.mapper.TaskEntityMapper;
import org.service.taskmanager.infrastructure.adapter.output.persistence.repository.TaskJpaRepository;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class TaskPersistenceAdapter implements TaskRepositoryPort {

    private final TaskJpaRepository taskJpaRepository;
    private final TaskEntityMapper taskEntityMapper;

    @Override
    public Task save(Task task) {
        return taskEntityMapper.toDomain(taskJpaRepository.save(taskEntityMapper.toEntity(task)));
    }

    @Override
    public Optional<Task> findByIdAndUserId(UUID taskId, UUID userId) {
        return taskJpaRepository.findByIdAndUserId(taskId, userId).map(taskEntityMapper::toDomain);
    }

    @Override
    public Optional<Task> findById(UUID taskId) {
        return taskJpaRepository.findById(taskId).map(taskEntityMapper::toDomain);
    }

    @Override
    public List<Task> findAllByUserId(UUID userId) {
        return taskJpaRepository.findAllByUserId(userId)
                .stream()
                .map(taskEntityMapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public void deleteById(UUID taskId) {
        taskJpaRepository.deleteById(taskId);
    }

    @Override
    public boolean existsByIdAndUserId(UUID taskId, UUID userId) {
        return taskJpaRepository.existsByIdAndUserId(taskId, userId);
    }
}
