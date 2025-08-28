package com.groombook.backend.auth;

import com.groombook.backend.user.*;
import lombok.Data;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final UserRepository users;
    private final BCryptPasswordEncoder bCrypt;
    private final JwtService jwt;

    public AuthController(UserRepository users, BCryptPasswordEncoder bCrypt, JwtService jwt) {
        this.users = users; this.bCrypt = bCrypt; this.jwt = jwt;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest req) {
        if (users.existsByEmail(req.email)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email already in use"));
        }
        Role role = Role.valueOf(req.role.toUpperCase());
        User u = users.save(User.builder()
            .email(req.email.trim().toLowerCase())
            .passwordHash(bCrypt.encode(req.password))
            .role(role)
            .displayName(req.displayName)
            .build());
        String token = jwt.generate(u.getEmail(), Map.of("role", u.getRole().name(), "name", u.getDisplayName()), 60L * 60 * 24 * 7);
        return ResponseEntity.ok(Map.of("token", token, "role", u.getRole().name(), "email", u.getEmail(), "name", u.getDisplayName()));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        User u = users.findByEmail(req.email.trim().toLowerCase()).orElse(null);
        if (u == null || !bCrypt.matches(req.password, u.getPasswordHash())) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
        }
        String token = jwt.generate(u.getEmail(), Map.of("role", u.getRole().name(), "name", u.getDisplayName()), 60L * 60 * 24 * 7);
        return ResponseEntity.ok(Map.of("token", token, "role", u.getRole().name(), "email", u.getEmail(), "name", u.getDisplayName()));
    }

    @Data static class RegisterRequest {
        public String email;
        public String password;
        public String role;
        public String displayName;
    }
    @Data static class LoginRequest {
        public String email;
        public String password;
    }
}
