package org.service.taskmanager.application.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import org.service.taskmanager.domain.model.TaskPriority;
import org.service.taskmanager.domain.model.TaskStatus;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class TaskResponse {
    private UUID id;
    private String title;
    private String description;
    private TaskStatus status;
    private TaskPriority priority;
    private LocalDateTime dueDate;
    private UUID userId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
