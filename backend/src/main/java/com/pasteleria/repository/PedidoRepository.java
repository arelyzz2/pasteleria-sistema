package com.pasteleria.repository;

import com.pasteleria.entity.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    List<Pedido> findAllByOrderByCreadoEnDesc();
    List<Pedido> findByClienteCorreoIgnoreCaseOrderByCreadoEnDesc(String clienteCorreo);
}
