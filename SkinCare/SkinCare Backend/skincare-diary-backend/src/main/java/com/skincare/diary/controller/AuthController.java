package com.skincare.diary.controller;

import com.skincare.diary.dto.LoginRequest;
import com.skincare.diary.dto.LoginResponse;
import com.skincare.diary.dto.UserDTO;
import com.skincare.diary.model.User;
import com.skincare.diary.repository.UserRepository;
import lombok.Getter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Optional;

@Getter
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        Optional<User> userOptional = userRepository.findByUsername(loginRequest.getUsername());

        if (userOptional.isPresent()) {
            User user = userOptional.get();
            if (user.getPassword().equals(loginRequest.getPassword())) {
                LoginResponse response = new LoginResponse();
                response.setId(user.getId());
                response.setUsername(user.getUsername());
                response.setEmail(user.getEmail());
                response.setProfilePicture(user.getProfilePicture());
                return ResponseEntity.ok(response);
            }
        }

        return ResponseEntity.badRequest().body("Invalid username or password");
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody UserDTO userDTO) {
        if (userRepository.existsByUsername(userDTO.getUsername())) {
            return ResponseEntity.badRequest().body("Username already taken");
        }

        if (userRepository.existsByEmail(userDTO.getEmail())) {
            return ResponseEntity.badRequest().body("Email already in use");
        }

        User user = new User();
        user.setUsername(userDTO.getUsername());
        user.setEmail(userDTO.getEmail());
        user.setPassword(userDTO.getPassword());
        user.setProfilePicture(userDTO.getProfilePicture());
        user.setSkinType(userDTO.getSkinType());
        user.setSkinConcerns(userDTO.getSkinConcerns());

        User savedUser = userRepository.save(user);

        savedUser.setPassword("Password not displayed");

        return ResponseEntity.ok(savedUser);
    }
}