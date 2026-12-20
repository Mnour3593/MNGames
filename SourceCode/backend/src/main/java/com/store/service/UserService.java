package com.store.service;

import com.store.entity.User;
import com.store.exception.BadRequestException;
import com.store.exception.ResourceNotFoundException;
import com.store.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {
    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional
    public User sync(String firebaseUid, String email, String displayName) {
        if (email == null || email.isBlank()) {
            throw new BadRequestException("Verified Firebase account must include an email address");
        }
        User user = userRepository.findByFirebaseUid(firebaseUid)
                .orElseGet(() -> new User(firebaseUid, email, displayName));
        if (!user.getEmail().equals(email) || !java.util.Objects.equals(user.getDisplayName(), displayName)) {
            user.syncProfile(email, displayName);
        }
        return userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public User getById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
