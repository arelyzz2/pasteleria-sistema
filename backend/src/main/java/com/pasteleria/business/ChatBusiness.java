package com.pasteleria.business;

import com.pasteleria.dto.request.MensajeChatRequest;
import com.pasteleria.dto.response.MensajeChatResponse;
import com.pasteleria.entity.MensajeChat;
import com.pasteleria.repository.MensajeChatRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;

@Service
public class ChatBusiness {

    private static final Set<String> REMITENTES = Set.of("CLIENTE", "ADMIN");
    private final MensajeChatRepository mensajeRepository;

    public ChatBusiness(MensajeChatRepository mensajeRepository) {
        this.mensajeRepository = mensajeRepository;
    }

    public List<MensajeChatResponse> listar(String correo) {
        List<MensajeChat> mensajes = correo == null || correo.isBlank()
                ? mensajeRepository.findAllByOrderByCreadoEnAsc()
                : mensajeRepository.findByClienteCorreoIgnoreCaseOrderByCreadoEnAsc(correo.trim());
        return mensajes.stream().map(this::toResponse).toList();
    }

    public MensajeChatResponse enviar(MensajeChatRequest request) {
        String correo = request.getClienteCorreo() == null ? "" : request.getClienteCorreo().trim().toLowerCase();
        String texto = request.getTexto() == null ? "" : request.getTexto().trim();
        String remitente = request.getRemitente() == null ? "" : request.getRemitente().trim().toUpperCase();
        if (request.getClienteNombre() == null || request.getClienteNombre().isBlank()
                || correo.isBlank() || texto.isBlank() || texto.length() > 1200
                || !REMITENTES.contains(remitente)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Completa los datos para enviar el mensaje");
        }

        MensajeChat mensaje = new MensajeChat();
        mensaje.setClienteNombre(request.getClienteNombre().trim());
        mensaje.setClienteCorreo(correo);
        mensaje.setTexto(texto);
        mensaje.setColorPreferido(request.getColorPreferido());
        mensaje.setRemitente(remitente);
        return toResponse(mensajeRepository.save(mensaje));
    }

    private MensajeChatResponse toResponse(MensajeChat mensaje) {
        return new MensajeChatResponse(mensaje.getId(), mensaje.getClienteNombre(), mensaje.getClienteCorreo(),
                mensaje.getTexto(), mensaje.getColorPreferido(), mensaje.getRemitente(), mensaje.getCreadoEn());
    }
}
