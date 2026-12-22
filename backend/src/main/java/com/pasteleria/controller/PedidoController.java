package com.pasteleria.controller;

import com.pasteleria.business.PedidoBusiness;
import com.pasteleria.business.SessionTokenService;
import com.pasteleria.business.UsuarioBusiness;
import com.pasteleria.dto.request.PedidoRequest;
import com.pasteleria.dto.response.PedidoResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pedidos")
public class PedidoController {

    private final PedidoBusiness pedidoBusiness;
    private final SessionTokenService sessionTokenService;
    private final UsuarioBusiness usuarioBusiness;

    public PedidoController(
            PedidoBusiness pedidoBusiness, SessionTokenService sessionTokenService, UsuarioBusiness usuarioBusiness) {
        this.pedidoBusiness = pedidoBusiness;
        this.sessionTokenService = sessionTokenService;
        this.usuarioBusiness = usuarioBusiness;
    }

    @GetMapping
    public List<PedidoResponse> listar() {
        return pedidoBusiness.listar();
    }

    @GetMapping("/mis-pedidos")
    public List<PedidoResponse> listarPropios(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        Long usuarioId = sessionTokenService.validar(authorization);
        return pedidoBusiness.listarPorCorreo(usuarioBusiness.usuarioAutenticado(usuarioId).getCorreo());
    }

    @PostMapping
    public ResponseEntity<PedidoResponse> crear(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody PedidoRequest request) {
        if (authorization != null) {
            Long usuarioId = sessionTokenService.validar(authorization);
            var usuario = usuarioBusiness.usuarioAutenticado(usuarioId);
            request.setClienteNombre(usuario.getNombre());
            request.setClienteCorreo(usuario.getCorreo());
        }
        return ResponseEntity.ok(pedidoBusiness.crear(request));
    }

    @PatchMapping("/{id}/estado")
    public ResponseEntity<PedidoResponse> cambiarEstado(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(pedidoBusiness.cambiarEstado(id, body.get("estado")));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        pedidoBusiness.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}