package com.pasteleria.business;

import com.pasteleria.dto.request.LoginRequest;
import com.pasteleria.dto.request.RegistroRequest;
import com.pasteleria.dto.response.UsuarioResponse;
import com.pasteleria.entity.Usuario;
import com.pasteleria.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Base64;

@Service
public class UsuarioBusiness {

    private final UsuarioRepository usuarioRepository;
    private final SessionTokenService sessionTokenService;

    public UsuarioBusiness(UsuarioRepository usuarioRepository, SessionTokenService sessionTokenService) {
        this.usuarioRepository = usuarioRepository;
        this.sessionTokenService = sessionTokenService;
    }

    public UsuarioResponse login(LoginRequest request) {
        if (request.getCorreo() == null || request.getPassword() == null
                || request.getCorreo().isBlank() || request.getPassword().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Correo y contraseña son obligatorios");
        }

        Usuario usuario = usuarioRepository
                .findByCorreo(request.getCorreo().trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Correo o contraseña incorrectos"));

        if (!usuario.getPassword().equals(request.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Correo o contraseña incorrectos");
        }

        UsuarioResponse response = new UsuarioResponse(
                usuario.getId(),
                usuario.getNombre(),
                usuario.getCorreo(),
                usuario.getRol()
        );
        response.setFotoPerfil(usuario.getFotoPerfil());
        response.setToken(sessionTokenService.emitir(usuario.getId()));
        return response;
    }

    public UsuarioResponse perfil(Long usuarioId) {
        return respuesta(usuarioPorId(usuarioId));
    }

    public UsuarioResponse actualizarPerfil(Long usuarioId, PerfilUpdateRequest request) {
        Usuario usuario = usuarioPorId(usuarioId);
        String nombre = request.getNombre() == null ? "" : request.getNombre().trim();
        if (nombre.length() < 2 || nombre.length() > 80) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El nombre debe tener entre 2 y 80 caracteres");
        }

        String foto = request.getFotoPerfil();
        if (foto != null && !foto.isBlank()) {
            if (!foto.matches("^data:image/jpeg;base64,[A-Za-z0-9+/]+={0,2}$")) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La foto debe ser una imagen válida");
            }
            try {
                byte[] bytes = Base64.getDecoder().decode(foto.substring(foto.indexOf(',') + 1));
                if (bytes.length > 450_000) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La foto comprimida no debe superar 450 KB");
                }
                if (bytes.length < 3 || (bytes[0] & 0xff) != 0xff
                        || (bytes[1] & 0xff) != 0xd8 || (bytes[2] & 0xff) != 0xff) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La foto debe ser una imagen JPEG válida");
                }
            } catch (IllegalArgumentException exception) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La foto debe ser una imagen válida");
            }
            usuario.setFotoPerfil(foto);
        }

        usuario.setNombre(nombre);
        return respuesta(usuarioRepository.save(usuario));
    }

    public Usuario usuarioAutenticado(Long usuarioId) {
        return usuarioPorId(usuarioId);
    }

    private Usuario usuarioPorId(Long usuarioId) {
        return usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "La sesión no es válida"));
    }

    private UsuarioResponse respuesta(Usuario usuario) {
        UsuarioResponse response = new UsuarioResponse(
                usuario.getId(), usuario.getNombre(), usuario.getCorreo(), usuario.getRol());
        response.setFotoPerfil(usuario.getFotoPerfil());
        return response;
    }

    public UsuarioResponse registrar(RegistroRequest request) {
        String correoNormalizado = request.getCorreo().trim().toLowerCase();

        if (usuarioRepository.findByCorreo(correoNormalizado).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El correo ya está registrado");
        }

        Usuario usuario = new Usuario();
        usuario.setNombre(request.getNombre().trim());
        usuario.setCorreo(correoNormalizado);
        usuario.setPassword(request.getPassword());
        usuario.setRol("CLIENTE");

        Usuario guardado = usuarioRepository.save(usuario);

        return new UsuarioResponse(
                guardado.getId(),
                guardado.getNombre(),
                guardado.getCorreo(),
                guardado.getRol()
        );
    }
}
