package com.pasteleria.controller;

import com.pasteleria.business.PedidoBusiness;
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

    public PedidoController(PedidoBusiness pedidoBusiness) {
        this.pedidoBusiness = pedidoBusiness;
    }

    @GetMapping
    public List<PedidoResponse> listar() {
        return pedidoBusiness.listar();
    }

    @PostMapping
    public ResponseEntity<PedidoResponse> crear(@Valid @RequestBody PedidoRequest request) {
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