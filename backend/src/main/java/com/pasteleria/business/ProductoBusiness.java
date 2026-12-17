package com.pasteleria.business;

import com.pasteleria.dto.request.ProductoRequest;
import com.pasteleria.dto.response.ProductoResponse;
import com.pasteleria.entity.Producto;
import com.pasteleria.repository.ProductoRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductoBusiness {

    private final ProductoRepository productoRepository;

    public ProductoBusiness(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    public List<ProductoResponse> listar() {
        return productoRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<ProductoResponse> filtrarConCriteria(
            String nombre,
            String categoria,
            Boolean recomendado,
            Double precioMin,
            Double precioMax) {

        Specification<Producto> spec = (root, query, cb) -> {
            List<Predicate> predicados = new ArrayList<>();

            if (nombre != null && !nombre.isBlank()) {
                predicados.add(cb.like(
                        cb.lower(root.get("nombre")),
                        "%" + nombre.toLowerCase().trim() + "%"
                ));
            }

            if (categoria != null && !categoria.isBlank()) {
                predicados.add(cb.equal(
                        cb.lower(root.get("categoria")),
                        categoria.toLowerCase().trim()
                ));
            }

            if (recomendado != null) {
                predicados.add(cb.equal(root.get("recomendado"), recomendado));
            }

            if (precioMin != null) {
                predicados.add(cb.greaterThanOrEqualTo(root.get("precio"), precioMin));
            }

            if (precioMax != null) {
                predicados.add(cb.lessThanOrEqualTo(root.get("precio"), precioMax));
            }

            return cb.and(predicados.toArray(new Predicate[0]));
        };

        return productoRepository.findAll(spec).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public ProductoResponse crear(ProductoRequest request) {
        validar(request);

        Producto producto = new Producto();
        aplicar(producto, request);

        Producto guardado = productoRepository.save(producto);
        return toResponse(guardado);
    }

    public ProductoResponse actualizar(Long id, ProductoRequest request) {
        validar(request);
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));
        aplicar(producto, request);
        return toResponse(productoRepository.save(producto));
    }

    public void eliminar(Long id) {
        if (!productoRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado");
        }
        productoRepository.deleteById(id);
    }

    private void validar(ProductoRequest request) {
        if (request.getNombre() == null || request.getNombre().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El nombre es obligatorio");
        }
        if (request.getPrecio() == null || request.getPrecio() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El precio es obligatorio y debe ser >= 0");
        }
    }

    private void aplicar(Producto producto, ProductoRequest request) {
        producto.setNombre(request.getNombre().trim());
        producto.setPrecio(request.getPrecio());
        producto.setDescripcion(request.getDescripcion());
        producto.setImagenUrl(request.getImagenUrl());
    }

    private ProductoResponse toResponse(Producto p) {
        return new ProductoResponse(
                p.getId(),
                p.getNombre(),
                p.getPrecio(),
                p.getDescripcion(),
                p.getImagenUrl()
        );
    }
}