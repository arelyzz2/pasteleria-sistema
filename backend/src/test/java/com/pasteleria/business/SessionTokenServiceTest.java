package com.pasteleria.business;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class SessionTokenServiceTest {

    private final SessionTokenService tokenService = new SessionTokenService(
            "test-secret-long-enough-to-sign-session-tokens");

    @Test
    void tokenEmitidoIdentificaAlUsuario() {
        String token = tokenService.emitir(42L);
        assertEquals(42L, tokenService.validar("Bearer " + token));
    }

    @Test
    void rechazaTokensAusentesOModificados() {
        assertThrows(ResponseStatusException.class, () -> tokenService.validar(null));
        String token = tokenService.emitir(42L);
        assertThrows(ResponseStatusException.class, () -> tokenService.validar("Bearer " + token + "x"));
    }
}
