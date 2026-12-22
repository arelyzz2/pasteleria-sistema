package com.pasteleria.repository;

import com.pasteleria.entity.PagoYape;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PagoYapeRepository extends JpaRepository<PagoYape, Long> {
    @EntityGraph(attributePaths = "pedido")
    List<PagoYape> findAllByOrderByFechaHoraDesc();
    boolean existsByPedido_Id(Long pedidoId);
}
