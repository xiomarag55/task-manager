package org.service.taskmanager.infrastructure.adapter.output.persistence.repository;

import org.service.taskmanager.infrastructure.adapter.output.persistence.entity.TaskEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface TaskJpaRepository extends JpaRepository<TaskEntity, UUID> {
    Optional<TaskEntity> findByIdAndUserId(UUID id, UUID userId);
    List<TaskEntity> findAllByUserId(UUID userId);
    boolean existsByIdAndUserId(UUID id, UUID userId);
}
