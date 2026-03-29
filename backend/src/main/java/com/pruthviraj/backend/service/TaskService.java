package com.pruthviraj.backend.service;

import java.util.Comparator;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pruthviraj.backend.dto.TaskCreateRequest;
import com.pruthviraj.backend.dto.TaskResponse;
import com.pruthviraj.backend.dto.TaskUpdateRequest;
import com.pruthviraj.backend.exception.ForbiddenOperationException;
import com.pruthviraj.backend.exception.ResourceNotFoundException;
import com.pruthviraj.backend.model.Role;
import com.pruthviraj.backend.model.Task;
import com.pruthviraj.backend.model.TaskStatus;
import com.pruthviraj.backend.model.User;
import com.pruthviraj.backend.repository.TaskRepository;
import com.pruthviraj.backend.repository.UserRepository;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskService(TaskRepository taskRepository, UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public TaskResponse createTask(TaskCreateRequest request, String requesterEmail) {
        User requester = getUserByEmail(requesterEmail);

        Task task = new Task();
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setCreatedBy(requester);

        if (request.getStatus() != null) {
            task.setStatus(request.getStatus());
        }

        if (request.getAssignedTo() != null) {
            User assignee = getActiveUserById(request.getAssignedTo());
            task.setAssignedTo(assignee);
        }

        Task savedTask = taskRepository.save(task);
        return toResponse(savedTask);
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getTasks(TaskStatus status, Long assignedTo, String requesterEmail) {
        User requester = getUserByEmail(requesterEmail);

        return taskRepository.findAll().stream()
                .filter(task -> canViewTask(requester, task))
                .filter(task -> status == null || task.getStatus() == status)
                .filter(task -> assignedTo == null || (task.getAssignedTo() != null
                        && task.getAssignedTo().getId().equals(assignedTo)))
                .sorted(Comparator.comparing(Task::getUpdatedAt).reversed())
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public TaskResponse getTaskById(Long taskId, String requesterEmail) {
        User requester = getUserByEmail(requesterEmail);
        Task task = getTaskEntity(taskId);

        if (!canViewTask(requester, task)) {
            throw new ForbiddenOperationException("You are not allowed to view this task");
        }

        return toResponse(task);
    }

    @Transactional
    public TaskResponse updateTask(Long taskId, TaskUpdateRequest request, String requesterEmail) {
        User requester = getUserByEmail(requesterEmail);
        Task task = getTaskEntity(taskId);

        if (!canUpdateTask(requester, task)) {
            throw new ForbiddenOperationException("You are not allowed to update this task");
        }

        if (request.getTitle() != null) {
            task.setTitle(request.getTitle());
        }
        if (request.getDescription() != null) {
            task.setDescription(request.getDescription());
        }
        if (request.getStatus() != null) {
            task.setStatus(request.getStatus());
        }
        if (request.getAssignedTo() != null) {
            if (requester.getRole() == Role.USER && !task.getCreatedBy().getId().equals(requester.getId())) {
                throw new ForbiddenOperationException("Users can assign only tasks created by themselves");
            }
            task.setAssignedTo(getActiveUserById(request.getAssignedTo()));
        }

        Task savedTask = taskRepository.save(task);
        return toResponse(savedTask);
    }

    @Transactional
    public void deleteTask(Long taskId, String requesterEmail) {
        User requester = getUserByEmail(requesterEmail);
        Task task = getTaskEntity(taskId);

        if (!canDeleteTask(requester, task)) {
            throw new ForbiddenOperationException("You are not allowed to delete this task");
        }

        taskRepository.delete(task);
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private User getActiveUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        if (!user.isActive()) {
            throw new IllegalArgumentException("Cannot assign task to inactive user");
        }
        return user;
    }

    private Task getTaskEntity(Long taskId) {
        return taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + taskId));
    }

    private boolean canViewTask(User requester, Task task) {
        if (requester.getRole() == Role.ADMIN) {
            return true;
        }

        boolean createdByRequester = task.getCreatedBy() != null && task.getCreatedBy().getId().equals(requester.getId());
        boolean assignedToRequester = task.getAssignedTo() != null && task.getAssignedTo().getId().equals(requester.getId());

        return createdByRequester || assignedToRequester;
    }

    private boolean canUpdateTask(User requester, Task task) {
        if (requester.getRole() == Role.ADMIN) {
            return true;
        }

        return task.getAssignedTo() != null && task.getAssignedTo().getId().equals(requester.getId());
    }

    private boolean canDeleteTask(User requester, Task task) {
        if (requester.getRole() == Role.ADMIN) {
            return true;
        }

        return task.getCreatedBy() != null && task.getCreatedBy().getId().equals(requester.getId());
    }

    private TaskResponse toResponse(Task task) {
        TaskResponse response = new TaskResponse();
        response.setId(task.getId());
        response.setTitle(task.getTitle());
        response.setDescription(task.getDescription());
        response.setStatus(task.getStatus());
        response.setCreatedAt(task.getCreatedAt());
        response.setUpdatedAt(task.getUpdatedAt());

        if (task.getAssignedTo() != null) {
            response.setAssignedToId(task.getAssignedTo().getId());
            response.setAssignedToName(task.getAssignedTo().getName());
        }

        if (task.getCreatedBy() != null) {
            response.setCreatedById(task.getCreatedBy().getId());
            response.setCreatedByName(task.getCreatedBy().getName());
        }

        return response;
    }
}
