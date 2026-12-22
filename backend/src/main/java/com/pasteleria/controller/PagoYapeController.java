package com.pasteleria.controller;

import com.pasteleria.business.PagoYapeBusiness;
import com.pasteleria.business.SessionTokenService;
import com.pasteleria.business.UsuarioBusiness;
import com.pasteleria.dto.request.PagoYapeRequest;
import com.pasteleria.dto.response.PagoYapeResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/pagos-yape")
public class PagoYapeController {

    private final PagoYapeBusiness pagoBusiness;
    private final SessionTokenService sessionTokenService;
    private final UsuarioBusiness usuarioBusiness;

    public PagoYapeController(PagoYapeBusiness pagoBusiness, SessionTokenService sessionTokenService,
                              UsuarioBusiness usuarioBusiness) {
        this.pagoBusiness = pagoBusiness;
        this.sessionTokenService = sessionTokenService;
        this.usuarioBusiness = usuarioBusiness;
    }

    @GetMapping
    public List<PagoYapeResponse> listar(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        verificarAdministrador(authorization);
        return pagoBusiness.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PagoYapeResponse registrar(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody PagoYapeRequest request) {
        verificarAdministrador(authorization);
        return pagoBusiness.registrar(request);
    }

    private void verificarAdministrador(String authorization) {
        Long usuarioId = sessionTokenService.validar(authorization);
        if (!"ADMIN".equals(usuarioBusiness.usuarioAutenticado(usuarioId).getRol())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Se requiere el rol ADMIN");
        }
    }
}
