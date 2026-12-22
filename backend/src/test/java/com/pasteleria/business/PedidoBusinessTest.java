package com.pasteleria.business;

import com.pasteleria.dto.request.PedidoRequest;
import com.pasteleria.dto.response.PedidoResponse;
import com.pasteleria.entity.Pedido;
import com.pasteleria.repository.PedidoRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PedidoBusinessTest {

    @Mock
    private PedidoRepository pedidoRepository;

    @InjectMocks
    private PedidoBusiness pedidoBusiness;

    private Pedido crearPedidoMock() {
        Pedido p = new Pedido();
        p.setId(1L);
        p.setClienteNombre("Luis");
        p.setClienteCorreo("luis@correo.com");
        p.setDetalle("Torta chocolate");
        p.setTotal(50.0);
        p.setEstado("RECIBIDO");
        p.setCreadoEn(LocalDateTime.now());
        return p;
    }

    @Test
    void listarPedidos() {
        when(pedidoRepository.findAllByOrderByCreadoEnDesc()).thenReturn(List.of(crearPedidoMock()));
        assertEquals(1, pedidoBusiness.listar().size());
    }

    @Test
    void listarPedidosFiltradosPorCorreo() {
        when(pedidoRepository.findByClienteCorreoIgnoreCaseOrderByCreadoEnDesc("luis@correo.com"))
                .thenReturn(List.of(crearPedidoMock()));

        List<PedidoResponse> pedidos = pedidoBusiness.listarPorCorreo("luis@correo.com");

        assertEquals(1, pedidos.size());
        assertEquals("luis@correo.com", pedidos.get(0).getClienteCorreo());
        verify(pedidoRepository).findByClienteCorreoIgnoreCaseOrderByCreadoEnDesc("luis@correo.com");
    }

    @Test
    void crearPedidoValido() {
        PedidoRequest req = new PedidoRequest();
        req.setClienteNombre("Luis");
        req.setClienteCorreo("luis@correo.com");
        req.setDetalle("Torta");
        req.setTotal(45.0);

        when(pedidoRepository.save(any(Pedido.class))).thenReturn(crearPedidoMock());
        PedidoResponse res = pedidoBusiness.crear(req);
        assertEquals("Luis", res.getClienteNombre());
    }

    @Test
    void crearPedidoInvalido() {
        PedidoRequest req = new PedidoRequest();
        assertThrows(ResponseStatusException.class, () -> pedidoBusiness.crear(req));

        req.setClienteNombre("Luis");
        req.setClienteCorreo("luis@correo.com");
        req.setDetalle("Torta");
        req.setTotal(0.0);
        assertThrows(ResponseStatusException.class, () -> pedidoBusiness.crear(req));
    }

    @Test
    void cambiarEstadoValidoYErrores() {
        assertThrows(ResponseStatusException.class, () -> pedidoBusiness.cambiarEstado(1L, null));
        assertThrows(ResponseStatusException.class, () -> pedidoBusiness.cambiarEstado(1L, "INVALIDO"));

        when(pedidoRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResponseStatusException.class, () -> pedidoBusiness.cambiarEstado(99L, "LISTO"));

        Pedido p = crearPedidoMock();
        when(pedidoRepository.findById(1L)).thenReturn(Optional.of(p));
        when(pedidoRepository.save(any(Pedido.class))).thenReturn(p);
        assertEquals("LISTO", pedidoBusiness.cambiarEstado(1L, "listo").getEstado());
    }

    @Test
    void eliminarPedidoValidoYNoEncontrado() {
        when(pedidoRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResponseStatusException.class, () -> pedidoBusiness.eliminar(99L));

        Pedido p = crearPedidoMock();
        when(pedidoRepository.findById(1L)).thenReturn(Optional.of(p));
        pedidoBusiness.eliminar(1L);
        verify(pedidoRepository).delete(p);
    }
}