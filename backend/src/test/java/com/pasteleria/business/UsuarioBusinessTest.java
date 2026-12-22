package com.pasteleria.business;

import com.pasteleria.dto.request.LoginRequest;
import com.pasteleria.dto.response.UsuarioResponse;
import com.pasteleria.entity.Usuario;
import com.pasteleria.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UsuarioBusinessTest {

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private SessionTokenService sessionTokenService;

    @InjectMocks
    private UsuarioBusiness usuarioBusiness;

    @Test
    void loginExitoso() {
        Usuario u = new Usuario();
        u.setId(1L);
        u.setNombre("Admin");
        u.setCorreo("admin@correo.com");
        u.setPassword("123456");
        u.setRol("ADMIN");

        LoginRequest req = new LoginRequest();
        req.setCorreo(" admin@correo.com ");
        req.setPassword("123456");

        when(usuarioRepository.findByCorreo("admin@correo.com")).thenReturn(Optional.of(u));
        when(sessionTokenService.emitir(1L)).thenReturn("signed-token");
        UsuarioResponse res = usuarioBusiness.login(req);
        assertEquals("Admin", res.getNombre());
        assertEquals("signed-token", res.getToken());
    }

    @Test
    void actualizarPerfilNoModificaCorreoRolNiPassword() {
        Usuario usuario = new Usuario("Cliente", "cliente@correo.com", "secreto", "CLIENTE");
        usuario.setId(2L);
        when(usuarioRepository.findById(2L)).thenReturn(Optional.of(usuario));
        when(usuarioRepository.save(usuario)).thenReturn(usuario);
        PerfilUpdateRequest request = new PerfilUpdateRequest();
        request.setNombre("Nuevo nombre");
        request.setFotoPerfil("data:image/jpeg;base64,/9j/");

        UsuarioResponse actualizada = usuarioBusiness.actualizarPerfil(2L, request);

        assertEquals("Nuevo nombre", actualizada.getNombre());
        assertEquals("data:image/jpeg;base64,/9j/", actualizada.getFotoPerfil());
        assertEquals("cliente@correo.com", usuario.getCorreo());
        assertEquals("CLIENTE", usuario.getRol());
        assertEquals("secreto", usuario.getPassword());
    }

    @Test
    void loginErrores() {
        LoginRequest req = new LoginRequest();
        assertThrows(ResponseStatusException.class, () -> usuarioBusiness.login(req));

        req.setCorreo("noexiste@correo.com");
        req.setPassword("123456");
        when(usuarioRepository.findByCorreo("noexiste@correo.com")).thenReturn(Optional.empty());
        assertThrows(ResponseStatusException.class, () -> usuarioBusiness.login(req));

        Usuario u = new Usuario();
        u.setCorreo("admin@correo.com");
        u.setPassword("correcta");
        req.setCorreo("admin@correo.com");
        req.setPassword("incorrecta");
        when(usuarioRepository.findByCorreo("admin@correo.com")).thenReturn(Optional.of(u));
        assertThrows(ResponseStatusException.class, () -> usuarioBusiness.login(req));
    }
}