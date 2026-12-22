package com.pasteleria.controller;

import com.pasteleria.business.PerfilUpdateRequest;
import com.pasteleria.business.SessionTokenService;
import com.pasteleria.business.UsuarioBusiness;
import com.pasteleria.dto.response.UsuarioResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/usuarios/perfil")
public class PerfilController {

    private final UsuarioBusiness usuarioBusiness;
    private final SessionTokenService sessionTokenService;

    public PerfilController(UsuarioBusiness usuarioBusiness, SessionTokenService sessionTokenService) {
        this.usuarioBusiness = usuarioBusiness;
        this.sessionTokenService = sessionTokenService;
    }

    @GetMapping
    public ResponseEntity<UsuarioResponse> obtener(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        return ResponseEntity.ok(usuarioBusiness.perfil(sessionTokenService.validar(authorization)));
    }

    @PutMapping
    public ResponseEntity<UsuarioResponse> actualizar(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody PerfilUpdateRequest request) {
        return ResponseEntity.ok(usuarioBusiness.actualizarPerfil(
                sessionTokenService.validar(authorization), request));
    }
}
