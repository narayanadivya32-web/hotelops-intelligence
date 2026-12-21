package com.travelcom.travelcom.controller;

import com.travelcom.travelcom.security.JwtService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final JwtService jwtService;

    public AuthController(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        // Demo auth: accept admin/admin only
        if ("admin".equals(req.username()) && "admin123".equals(req.password())) {
            String token = jwtService.generateToken(req.username());
            return ResponseEntity.ok(Map.of("token", token, "username", req.username()));
        }
        return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
    }

    public record LoginRequest(String username, String password) {}
}