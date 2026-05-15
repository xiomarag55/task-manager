package org.service.taskmanager.infrastructure.adapter.output.persistence.mapper;

import org.mapstruct.Mapper;
import org.service.taskmanager.domain.model.Task;
import org.service.taskmanager.infrastructure.adapter.output.persistence.entity.TaskEntity;

@Mapper(componentModel = "spring")
public interface TaskEntityMapper {
    TaskEntity toEntity(Task task);
    Task toDomain(TaskEntity entity);
}
