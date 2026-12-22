package com.pasteleria.business;

import com.pasteleria.dto.request.PedidoRequest;
import com.pasteleria.dto.response.PedidoResponse;
import com.pasteleria.entity.Pedido;
import com.pasteleria.repository.PedidoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;

@Service
public class PedidoBusiness {

    private static final Set<String> ESTADOS = Set.of(
            "RECIBIDO", "YAPE_POR_VERIFICAR", "EN_PREPARACION", "LISTO", "ENTREGADO", "CANCELADO");
    private final PedidoRepository pedidoRepository;

    public PedidoBusiness(PedidoRepository pedidoRepository) {
        this.pedidoRepository = pedidoRepository;
    }

    public List<PedidoResponse> listar() {
        return pedidoRepository.findAllByOrderByCreadoEnDesc().stream().map(this::toResponse).toList();
    }

    public List<PedidoResponse> listarPorCorreo(String correo) {
        return pedidoRepository.findByClienteCorreoIgnoreCaseOrderByCreadoEnDesc(correo)
                .stream().map(this::toResponse).toList();
    }

    public PedidoResponse crear(PedidoRequest request) {
        if (request.getClienteNombre() == null || request.getClienteNombre().isBlank()
                || request.getClienteCorreo() == null || request.getClienteCorreo().isBlank()
                || request.getDetalle() == null || request.getDetalle().isBlank()
                || request.getTotal() == null || request.getTotal() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Completa tus datos y agrega productos al pedido");
        }

        Pedido pedido = new Pedido();
        pedido.setClienteNombre(request.getClienteNombre().trim());
        pedido.setClienteCorreo(request.getClienteCorreo().trim().toLowerCase());
        pedido.setDetalle(request.getDetalle());
        pedido.setTotal(request.getTotal());
        pedido.setEstado("RECIBIDO");
        return toResponse(pedidoRepository.save(pedido));
    }

    public PedidoResponse cambiarEstado(Long id, String estado) {
        String estadoNormalizado = estado == null ? "" : estado.trim().toUpperCase();
        if (!ESTADOS.contains(estadoNormalizado)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Estado de pedido no válido");
        }
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pedido no encontrado"));
        pedido.setEstado(estadoNormalizado);
        return toResponse(pedidoRepository.save(pedido));
    }

    public void eliminar(Long id) {
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pedido no encontrado"));
        pedidoRepository.delete(pedido);
    }

    private PedidoResponse toResponse(Pedido pedido) {
        return new PedidoResponse(pedido.getId(), pedido.getClienteNombre(), pedido.getClienteCorreo(),
                pedido.getDetalle(), pedido.getTotal(), pedido.getEstado(), pedido.getCreadoEn());
    }
}
