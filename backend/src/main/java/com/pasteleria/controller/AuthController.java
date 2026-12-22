package com.pasteleria.controller;

import com.pasteleria.business.UsuarioBusiness;
import com.pasteleria.dto.request.LoginRequest;
import com.pasteleria.dto.request.RegistroRequest;
import com.pasteleria.dto.response.UsuarioResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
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

    /** POST /api/auth/registro */
    @PostMapping("/auth/registro")
    public ResponseEntity<UsuarioResponse> registro(@Valid @RequestBody RegistroRequest request) {
        UsuarioResponse response = usuarioBusiness.registrar(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
