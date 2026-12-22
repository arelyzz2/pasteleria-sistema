package com.pasteleria.business;

import com.pasteleria.dto.request.PagoYapeRequest;
import com.pasteleria.entity.Pedido;
import com.pasteleria.repository.PagoYapeRepository;
import com.pasteleria.repository.PedidoRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PagoYapeBusinessTest {

    @Mock
    private PagoYapeRepository pagoRepository;

    @Mock
    private PedidoRepository pedidoRepository;

    @InjectMocks
    private PagoYapeBusiness pagoBusiness;

    @Test
    void registrarPagoLoAsociaAlPedidoYPoneEstadoDeVerificacion() {
        Pedido pedido = pedido();
        when(pedidoRepository.findById(7L)).thenReturn(Optional.of(pedido));
        when(pagoRepository.existsByPedido_Id(7L)).thenReturn(false);
        when(pagoRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        PagoYapeRequest request = request();
        request.setClienteCorreo("luis@correo.com");

        var response = pagoBusiness.registrar(request);

        assertEquals("YAPE_POR_VERIFICAR", pedido.getEstado());
        assertEquals("PENDIENTE_VERIFICACION", response.getEstado());
        assertEquals(7L, response.getPedidoId());
        verify(pedidoRepository).save(pedido);
    }

    @Test
    void noRegistraPagoConCorreoDeOtroPedido() {
        when(pedidoRepository.findById(7L)).thenReturn(Optional.of(pedido()));
        when(pagoRepository.existsByPedido_Id(7L)).thenReturn(false);

        assertThrows(ResponseStatusException.class, () -> pagoBusiness.registrar(request()));
        verify(pagoRepository, never()).save(any());
    }

    private Pedido pedido() {
        Pedido pedido = new Pedido();
        pedido.setId(7L);
        pedido.setClienteNombre("Luis");
        pedido.setClienteCorreo("luis@correo.com");
        pedido.setDetalle("{\"productos\":[]}");
        pedido.setTotal(50.0);
        pedido.setEstado("RECIBIDO");
        return pedido;
    }

    private PagoYapeRequest request() {
        PagoYapeRequest request = new PagoYapeRequest();
        request.setPedidoId(7L);
        request.setClienteNombre("Luis");
        request.setClienteCorreo("otro@correo.com");
        request.setMonto(50.0);
        request.setCodigoOperacion("12345");
        request.setFechaHora(LocalDateTime.now());
        return request;
    }
}
