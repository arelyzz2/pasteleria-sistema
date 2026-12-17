package com.pasteleria.controller;

import com.pasteleria.business.ChatBusiness;
import com.pasteleria.dto.request.MensajeChatRequest;
import com.pasteleria.dto.response.MensajeChatResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatBusiness chatBusiness;

    public ChatController(ChatBusiness chatBusiness) {
        this.chatBusiness = chatBusiness;
    }

    @GetMapping
    public List<MensajeChatResponse> listar(@RequestParam(required = false) String correo) {
        return chatBusiness.listar(correo);
    }

    @PostMapping
    public ResponseEntity<MensajeChatResponse> enviar(@Valid @RequestBody MensajeChatRequest request) {
        return ResponseEntity.ok(chatBusiness.enviar(request));
    }
}