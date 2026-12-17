package com.pasteleria.repository;

import com.pasteleria.entity.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import java.util.List;

public interface ProductoRepository extends JpaRepository<Producto, Long>, JpaSpecificationExecutor<Producto> {
    List<Producto> findByCategoriaIgnoreCase(String categoria);
    List<Producto> findByRecomendadoTrue();
}