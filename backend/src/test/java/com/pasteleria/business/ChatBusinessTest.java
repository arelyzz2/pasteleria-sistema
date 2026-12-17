package com.pasteleria.business;

import com.pasteleria.dto.request.MensajeChatRequest;
import com.pasteleria.dto.response.MensajeChatResponse;
import com.pasteleria.entity.MensajeChat;
import com.pasteleria.repository.MensajeChatRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ChatBusinessTest {

    @Mock
    private MensajeChatRepository mensajeRepository;

    @InjectMocks
    private ChatBusiness chatBusiness;

    private MensajeChat crearMensajeMock() {
        MensajeChat m = new MensajeChat();
        m.setId(1L);
        m.setClienteNombre("Ana");
        m.setClienteCorreo("ana@correo.com");
        m.setTexto("Hola");
        m.setColorPreferido("Rosa");
        m.setRemitente("CLIENTE");
        m.setCreadoEn(LocalDateTime.now());
        return m;
    }

    @Test
    void listarSinCorreo() {
        when(mensajeRepository.findAllByOrderByCreadoEnAsc()).thenReturn(List.of(crearMensajeMock()));
        List<MensajeChatResponse> res = chatBusiness.listar(null);
        assertEquals(1, res.size());
        assertEquals(1, chatBusiness.listar("   ").size());
    }

    @Test
    void listarConCorreo() {
        when(mensajeRepository.findByClienteCorreoIgnoreCaseOrderByCreadoEnAsc("ana@correo.com"))
                .thenReturn(List.of(crearMensajeMock()));
        List<MensajeChatResponse> res = chatBusiness.listar(" ana@correo.com ");
        assertEquals(1, res.size());
    }

    @Test
    void enviarValido() {
        MensajeChatRequest req = new MensajeChatRequest();
        req.setClienteNombre("Ana");
        req.setClienteCorreo("ana@correo.com");
        req.setTexto("Quiero un pastel");
        req.setColorPreferido("Rosa");
        req.setRemitente("CLIENTE");

        when(mensajeRepository.save(any(MensajeChat.class))).thenReturn(crearMensajeMock());
        MensajeChatResponse res = chatBusiness.enviar(req);
        assertNotNull(res);
        assertEquals("Ana", res.getClienteNombre());
    }

    @Test
    void enviarInvalidoLanzaBadRequest() {
        MensajeChatRequest req = new MensajeChatRequest();
        assertThrows(ResponseStatusException.class, () -> chatBusiness.enviar(req));

        req.setClienteNombre("Ana");
        req.setClienteCorreo("ana@correo.com");
        req.setTexto("a".repeat(1201));
        req.setRemitente("CLIENTE");
        assertThrows(ResponseStatusException.class, () -> chatBusiness.enviar(req));

        req.setTexto("Hola");
        req.setRemitente("OTRO");
        assertThrows(ResponseStatusException.class, () -> chatBusiness.enviar(req));
    }
}