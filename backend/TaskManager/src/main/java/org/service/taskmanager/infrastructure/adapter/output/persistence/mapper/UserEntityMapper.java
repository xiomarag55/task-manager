package org.service.taskmanager.infrastructure.adapter.output.persistence.mapper;

import org.mapstruct.Mapper;
import org.service.taskmanager.domain.model.User;
import org.service.taskmanager.infrastructure.adapter.output.persistence.entity.UserEntity;

@Mapper(componentModel = "spring")
public interface UserEntityMapper {
    UserEntity toEntity(User user);
    User toDomain(UserEntity entity);
}
