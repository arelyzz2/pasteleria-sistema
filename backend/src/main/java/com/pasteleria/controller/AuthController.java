package com.pasteleria.controller;

import com.pasteleria.business.UsuarioBusiness;
import com.pasteleria.dto.request.LoginRequest;
import com.pasteleria.dto.response.UsuarioResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final UsuarioBusiness usuarioBusiness;

    public AuthController(UsuarioBusiness usuarioBusiness) {
        this.usuarioBusiness = usuarioBusiness;
    }

    /** POST /api/login */
    @PostMapping("/login")
    public ResponseEntity<UsuarioResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(usuarioBusiness.login(request));
    }
}