package com.pasteleria.dto.response;

import java.time.LocalDateTime;

public class MensajeChatResponse {

    private Long id;
    private String clienteNombre;
    private String clienteCorreo;
    private String texto;
    private String colorPreferido;
    private String remitente;
    private LocalDateTime creadoEn;

    public MensajeChatResponse(Long id, String clienteNombre, String clienteCorreo, String texto,
                               String colorPreferido, String remitente, LocalDateTime creadoEn) {
        this.id = id;
        this.clienteNombre = clienteNombre;
        this.clienteCorreo = clienteCorreo;
        this.texto = texto;
        this.colorPreferido = colorPreferido;
        this.remitente = remitente;
        this.creadoEn = creadoEn;
    }

    public Long getId() { return id; }
    public String getClienteNombre() { return clienteNombre; }
    public String getClienteCorreo() { return clienteCorreo; }
    public String getTexto() { return texto; }
    public String getColorPreferido() { return colorPreferido; }
    public String getRemitente() { return remitente; }
    public LocalDateTime getCreadoEn() { return creadoEn; }
}
