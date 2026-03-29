package com.pruthviraj.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pruthviraj.backend.model.Task;
import com.pruthviraj.backend.model.TaskStatus;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByStatus(TaskStatus status);

    List<Task> findByAssignedToId(Long assignedTo);

    List<Task> findByStatusAndAssignedToId(TaskStatus status, Long assignedTo);
}
