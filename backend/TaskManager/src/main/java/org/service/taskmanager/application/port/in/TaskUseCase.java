package org.service.taskmanager.application.port.in;

import org.service.taskmanager.application.dto.request.CreateTaskRequest;
import org.service.taskmanager.application.dto.request.UpdateTaskRequest;
import org.service.taskmanager.application.dto.response.TaskResponse;

import java.util.List;
import java.util.UUID;

public interface TaskUseCase {
    TaskResponse createTask(CreateTaskRequest request, UUID userId);
    TaskResponse updateTask(UUID taskId, UpdateTaskRequest request, UUID userId);
    void deleteTask(UUID taskId, UUID userId);
    TaskResponse getTaskById(UUID taskId, UUID userId);
    List<TaskResponse> getAllTasksByUser(UUID userId);
}
