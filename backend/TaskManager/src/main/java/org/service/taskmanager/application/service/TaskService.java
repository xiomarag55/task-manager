package org.service.taskmanager.application.service;

import lombok.RequiredArgsConstructor;
import org.service.taskmanager.application.dto.request.CreateTaskRequest;
import org.service.taskmanager.application.dto.request.UpdateTaskRequest;
import org.service.taskmanager.application.dto.response.TaskResponse;
import org.service.taskmanager.application.port.in.TaskUseCase;
import org.service.taskmanager.application.port.out.TaskRepositoryPort;
import org.service.taskmanager.domain.exception.TaskNotFoundException;
import org.service.taskmanager.domain.model.Task;
import org.service.taskmanager.domain.model.TaskPriority;
import org.service.taskmanager.domain.model.TaskStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskService implements TaskUseCase {

    private final TaskRepositoryPort taskRepositoryPort;

    @Override
    public TaskResponse createTask(CreateTaskRequest request, UUID userId) {
        Task task = new Task();
        task.setId(UUID.randomUUID());
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setStatus(request.getStatus() != null ? request.getStatus() : TaskStatus.PENDING);
        task.setPriority(request.getPriority() != null ? request.getPriority() : TaskPriority.MEDIUM);
        task.setDueDate(request.getDueDate());
        task.setUserId(userId);
        task.setCreatedAt(LocalDateTime.now());
        task.setUpdatedAt(LocalDateTime.now());

        return toResponse(taskRepositoryPort.save(task));
    }

    @Override
    public TaskResponse updateTask(UUID taskId, UpdateTaskRequest request, UUID userId) {
        Task task = taskRepositoryPort.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new TaskNotFoundException("Task not found with id: " + taskId));

        if (request.getTitle() != null) task.setTitle(request.getTitle());
        if (request.getDescription() != null) task.setDescription(request.getDescription());
        if (request.getStatus() != null) task.setStatus(request.getStatus());
        if (request.getPriority() != null) task.setPriority(request.getPriority());
        if (request.getDueDate() != null) task.setDueDate(request.getDueDate());
        task.setUpdatedAt(LocalDateTime.now());

        return toResponse(taskRepositoryPort.save(task));
    }

    @Override
    public void deleteTask(UUID taskId, UUID userId) {
        if (!taskRepositoryPort.existsByIdAndUserId(taskId, userId)) {
            throw new TaskNotFoundException("Task not found with id: " + taskId);
        }
        taskRepositoryPort.deleteById(taskId);
    }

    @Override
    public TaskResponse getTaskById(UUID taskId, UUID userId) {
        return toResponse(
                taskRepositoryPort.findByIdAndUserId(taskId, userId)
                        .orElseThrow(() -> new TaskNotFoundException("Task not found with id: " + taskId))
        );
    }

    @Override
    public List<TaskResponse> getAllTasksByUser(UUID userId) {
        return taskRepositoryPort.findAllByUserId(userId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private TaskResponse toResponse(Task task) {
        return new TaskResponse(
                task.getId(), task.getTitle(), task.getDescription(),
                task.getStatus(), task.getPriority(), task.getDueDate(),
                task.getUserId(), task.getCreatedAt(), task.getUpdatedAt()
        );
    }
}
