package com.pasteleria.dto.response;

import java.time.LocalDateTime;

public class PedidoResponse {

    private Long id;
    private String clienteNombre;
    private String clienteCorreo;
    private String detalle;
    private Double total;
    private String estado;
    private LocalDateTime creadoEn;

    public PedidoResponse(Long id, String clienteNombre, String clienteCorreo, String detalle,
                          Double total, String estado, LocalDateTime creadoEn) {
        this.id = id;
        this.clienteNombre = clienteNombre;
        this.clienteCorreo = clienteCorreo;
        this.detalle = detalle;
        this.total = total;
        this.estado = estado;
        this.creadoEn = creadoEn;
    }

    public Long getId() { return id; }
    public String getClienteNombre() { return clienteNombre; }
    public String getClienteCorreo() { return clienteCorreo; }
    public String getDetalle() { return detalle; }
    public Double getTotal() { return total; }
    public String getEstado() { return estado; }
    public LocalDateTime getCreadoEn() { return creadoEn; }
}
