package com.pasteleria.dto.response;

import java.time.LocalDateTime;

public class PagoYapeResponse {

    private final Long id;
    private final Long pedidoId;
    private final String clienteNombre;
    private final String clienteCorreo;
    private final Double monto;
    private final String codigoOperacion;
    private final LocalDateTime fechaHora;
    private final String estado;
    private final String detallePedido;

    public PagoYapeResponse(Long id, Long pedidoId, String clienteNombre, String clienteCorreo,
                            Double monto, String codigoOperacion, LocalDateTime fechaHora,
                            String estado, String detallePedido) {
        this.id = id;
        this.pedidoId = pedidoId;
        this.clienteNombre = clienteNombre;
        this.clienteCorreo = clienteCorreo;
        this.monto = monto;
        this.codigoOperacion = codigoOperacion;
        this.fechaHora = fechaHora;
        this.estado = estado;
        this.detallePedido = detallePedido;
    }

    public Long getId() { return id; }
    public Long getPedidoId() { return pedidoId; }
    public String getClienteNombre() { return clienteNombre; }
    public String getClienteCorreo() { return clienteCorreo; }
    public Double getMonto() { return monto; }
    public String getCodigoOperacion() { return codigoOperacion; }
    public LocalDateTime getFechaHora() { return fechaHora; }
    public String getEstado() { return estado; }
    public String getDetallePedido() { return detallePedido; }
}
