package com.logesh.placement.controller;

import com.logesh.placement.model.User;
import com.logesh.placement.service.AuthService;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;

    public AuthController(AuthService auth) { this.auth = auth; }

    public record LoginRequest(@Email @NotBlank String email, @NotBlank String password) {}

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public User register(@RequestBody User user) { return auth.register(user); }

    @PostMapping("/login")
    public User login(@RequestBody LoginRequest request) {
        return auth.login(request.email(), request.password());
    }
}
