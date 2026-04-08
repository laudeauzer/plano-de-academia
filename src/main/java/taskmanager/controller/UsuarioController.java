package taskmanager.controller;

import taskmanager.dto.MensagemResponse;
import taskmanager.dto.UsuarioLoginRequest;
import taskmanager.dto.UsuarioLoginResponse;
import taskmanager.dto.UsuarioRequest;
import taskmanager.dto.UsuarioResponse;
import taskmanager.dto.UsuarioVerificacaoRequest;
import taskmanager.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/usuarios")
public class UsuarioController {

    @Autowired
    private UsuarioService usuarioService;

    @PostMapping
    public ResponseEntity<UsuarioResponse> criar(@Valid @RequestBody UsuarioRequest request) {
        return ResponseEntity.status(201).body(usuarioService.criar(request));
    }

    @PostMapping("/registrar")
    public ResponseEntity<MensagemResponse> registrar(@Valid @RequestBody UsuarioRequest request) {
        usuarioService.registrar(request);
        return ResponseEntity.status(201).body(new MensagemResponse("Cadastro realizado. Verifique seu email com o código enviado."));
    }

    @PostMapping("/verificar")
    public ResponseEntity<MensagemResponse> verificar(@Valid @RequestBody UsuarioVerificacaoRequest request) {
        usuarioService.verificarCodigo(request);
        return ResponseEntity.ok(new MensagemResponse("Email verificado com sucesso."));
    }

    @GetMapping
    public ResponseEntity<List<UsuarioResponse>> listarTodos() {
        return ResponseEntity.ok(usuarioService.listarTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponse> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(usuarioService.buscarPorId(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<UsuarioResponse> atualizar(@PathVariable Long id,
                                                     @Valid @RequestBody UsuarioRequest request) {
        return ResponseEntity.ok(usuarioService.atualizar(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        usuarioService.deletar(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/login")
    public UsuarioLoginResponse login(@RequestBody UsuarioLoginRequest request) {
        return usuarioService.login(request);
    }
}