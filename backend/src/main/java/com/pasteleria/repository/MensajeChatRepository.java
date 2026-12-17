package com.pasteleria.repository;

import com.pasteleria.entity.MensajeChat;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MensajeChatRepository extends JpaRepository<MensajeChat, Long> {
    List<MensajeChat> findAllByOrderByCreadoEnAsc();
    List<MensajeChat> findByClienteCorreoIgnoreCaseOrderByCreadoEnAsc(String clienteCorreo);
}
