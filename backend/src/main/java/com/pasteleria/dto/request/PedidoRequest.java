package com.pasteleria.dto.request;

public class PedidoRequest {

    private String clienteNombre;
    private String clienteCorreo;
    private String detalle;
    private Double total;

    public String getClienteNombre() { return clienteNombre; }
    public void setClienteNombre(String clienteNombre) { this.clienteNombre = clienteNombre; }
    public String getClienteCorreo() { return clienteCorreo; }
    public void setClienteCorreo(String clienteCorreo) { this.clienteCorreo = clienteCorreo; }
    public String getDetalle() { return detalle; }
    public void setDetalle(String detalle) { this.detalle = detalle; }
    public Double getTotal() { return total; }
    public void setTotal(Double total) { this.total = total; }
}
