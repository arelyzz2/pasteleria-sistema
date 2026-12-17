package com.pasteleria.controller;

import com.pasteleria.business.ProductoBusiness;
import com.pasteleria.dto.request.ProductoRequest;
import com.pasteleria.dto.response.ProductoResponse;
import com.pasteleria.generic.ResponseGeneric;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ProductoController {

    private final ProductoBusiness productoBusiness;

    public ProductoController(ProductoBusiness productoBusiness) {
        this.productoBusiness = productoBusiness;
    }

    /** GET /api/productos */
    @GetMapping("/productos")
    public List<ProductoResponse> listar() {
        return productoBusiness.listar();
    }

    /** GET /api/productos/filtrar (Criteria + Predicates + ResponseGeneric) */
    @GetMapping("/productos/filtrar")
    public ResponseEntity<ResponseGeneric<List<ProductoResponse>>> filtrar(
            @RequestParam(required = false) String nombre,
            @RequestParam(required = false) String categoria,
            @RequestParam(required = false) Boolean recomendado,
            @RequestParam(required = false) Double precioMin,
            @RequestParam(required = false) Double precioMax) {

        List<ProductoResponse> lista = productoBusiness.filtrarConCriteria(
                nombre, categoria, recomendado, precioMin, precioMax
        );
        ResponseGeneric<List<ProductoResponse>> response = new ResponseGeneric<>(
                "success",
                "Consulta ejecutada con Criteria y Predicados",
                lista
        );
        return ResponseEntity.ok(response);
    }

    /** POST /api/productos */
    @PostMapping("/productos")
    public ResponseEntity<ProductoResponse> crear(@Valid @RequestBody ProductoRequest request) {
        return ResponseEntity.ok(productoBusiness.crear(request));
    }

    @PutMapping("/productos/{id}")
    public ResponseEntity<ProductoResponse> actualizar(@PathVariable Long id, @Valid @RequestBody ProductoRequest request) {
        return ResponseEntity.ok(productoBusiness.actualizar(id, request));
    }

    @DeleteMapping("/productos/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        productoBusiness.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}