package com.pasteleria.business;

import com.pasteleria.dto.request.PagoYapeRequest;
import com.pasteleria.dto.response.PagoYapeResponse;
import com.pasteleria.entity.PagoYape;
import com.pasteleria.entity.Pedido;
import com.pasteleria.repository.PagoYapeRepository;
import com.pasteleria.repository.PedidoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class PagoYapeBusiness {

    private final PagoYapeRepository pagoRepository;
    private final PedidoRepository pedidoRepository;

    public PagoYapeBusiness(PagoYapeRepository pagoRepository, PedidoRepository pedidoRepository) {
        this.pagoRepository = pagoRepository;
        this.pedidoRepository = pedidoRepository;
    }

    public List<PagoYapeResponse> listar() {
        return pagoRepository.findAllByOrderByFechaHoraDesc().stream().map(this::respuesta).toList();
    }

    @Transactional
    public PagoYapeResponse registrar(PagoYapeRequest request) {
        if (request.getPedidoId() == null || request.getMonto() == null || request.getMonto() <= 0
                || request.getClienteNombre() == null || request.getClienteNombre().isBlank()
                || request.getClienteCorreo() == null || request.getClienteCorreo().isBlank()
                || request.getCodigoOperacion() == null || request.getCodigoOperacion().isBlank()
                || request.getFechaHora() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Completa los datos del pago y el pedido");
        }
        Pedido pedido = pedidoRepository.findById(request.getPedidoId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pedido no encontrado"));
        if (pagoRepository.existsByPedido_Id(pedido.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El pedido ya tiene un pago registrado");
        }
        if (!pedido.getClienteCorreo().equalsIgnoreCase(request.getClienteCorreo().trim())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El correo no coincide con el pedido seleccionado");
        }

        PagoYape pago = new PagoYape();
        pago.setPedido(pedido);
        pago.setClienteNombre(request.getClienteNombre().trim());
        pago.setClienteCorreo(request.getClienteCorreo().trim().toLowerCase());
        pago.setMonto(request.getMonto());
        pago.setCodigoOperacion(request.getCodigoOperacion().trim());
        pago.setFechaHora(request.getFechaHora());
        pago.setEstado("PENDIENTE_VERIFICACION");
        pedido.setEstado("YAPE_POR_VERIFICAR");
        pedidoRepository.save(pedido);
        return respuesta(pagoRepository.save(pago));
    }

    private PagoYapeResponse respuesta(PagoYape pago) {
        Pedido pedido = pago.getPedido();
        return new PagoYapeResponse(pago.getId(), pedido.getId(), pago.getClienteNombre(),
                pago.getClienteCorreo(), pago.getMonto(), pago.getCodigoOperacion(),
                pago.getFechaHora(), pago.getEstado(), pedido.getDetalle());
    }
}
