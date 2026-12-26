package com.railmate.service;

import com.railmate.entity.Role;
import com.railmate.entity.User;
import com.railmate.exception.ResourceNotFoundException;
import com.railmate.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class UserService {

    private final UserRepository repository;

    public UserService(UserRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<User> findAll() {
        return repository.findAll();
    }

    @Transactional(readOnly = true)
    public User findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }

    public User updateProfile(Long userId, String name, String phone) {
        User user = findById(userId);
        user.setName(name);
        user.setPhone(phone);
        return repository.save(user);
    }

    public User changeRole(Long targetUserId, Role newRole, Long actingUserId) {
        if (targetUserId.equals(actingUserId)) {
            throw new IllegalArgumentException("You cannot change your own role.");
        }
        User user = findById(targetUserId);
        user.setRole(newRole);
        return repository.save(user);
    }

    public void delete(Long targetUserId, Long actingUserId) {
        if (targetUserId.equals(actingUserId)) {
            throw new IllegalArgumentException("You cannot delete your own account here.");
        }
        repository.delete(findById(targetUserId));
    }
}