package com.pasteleria.business;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;

@Service
public class SessionTokenService {

    private static final long DURACION_SEGUNDOS = 12 * 60 * 60;
    private final byte[] secret;

    public SessionTokenService(@Value("${app.auth.secret}") String secret) {
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
    }

    public String emitir(Long usuarioId) {
        String payload = usuarioId + "." + (Instant.now().getEpochSecond() + DURACION_SEGUNDOS);
        String encodedPayload = Base64.getUrlEncoder().withoutPadding()
                .encodeToString(payload.getBytes(StandardCharsets.UTF_8));
        return encodedPayload + "." + firmar(encodedPayload);
    }

    public Long validar(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            throw noAutorizado();
        }

        String[] partes = authorization.substring(7).split("\\.", -1);
        if (partes.length != 2 || !MessageDigest.isEqual(
                firmar(partes[0]).getBytes(StandardCharsets.US_ASCII),
                partes[1].getBytes(StandardCharsets.US_ASCII))) {
            throw noAutorizado();
        }

        try {
            String payload = new String(Base64.getUrlDecoder().decode(partes[0]), StandardCharsets.UTF_8);
            String[] claims = payload.split("\\.", -1);
            if (claims.length != 2) throw noAutorizado();
            long usuarioId = Long.parseLong(claims[0]);
            long expiracion = Long.parseLong(claims[1]);
            if (usuarioId <= 0 || expiracion <= Instant.now().getEpochSecond()) {
                throw noAutorizado();
            }
            return usuarioId;
        } catch (IllegalArgumentException exception) {
            throw noAutorizado();
        }
    }

    private String firmar(String payload) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            return Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(mac.doFinal(payload.getBytes(StandardCharsets.US_ASCII)));
        } catch (Exception exception) {
            throw new IllegalStateException("No se pudo firmar la sesión", exception);
        }
    }

    private ResponseStatusException noAutorizado() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "La sesión no es válida o ha expirado");
    }
}
