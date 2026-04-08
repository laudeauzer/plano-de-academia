package taskmanager.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import taskmanager.dto.RegistroCargaRequest;
import taskmanager.dto.RegistroCargaResponse;
import taskmanager.service.RegistroCargaService;

import java.util.List;

@RestController
@RequestMapping("/cargas")
@CrossOrigin(origins = "*")
public class RegistroCargaController {

    @Autowired
    private RegistroCargaService registroCargaService;

    @PostMapping("/usuario/{usuarioId}")
    public RegistroCargaResponse registrar(@PathVariable Long usuarioId,
                                           @RequestBody RegistroCargaRequest request) {
        return registroCargaService.registrar(usuarioId, request);
    }

    @GetMapping("/usuario/{usuarioId}")
    public List<RegistroCargaResponse> listarPorUsuario(@PathVariable Long usuarioId) {
        return registroCargaService.listarPorUsuario(usuarioId);
    }

    @GetMapping("/serie/{serieId}")
    public List<RegistroCargaResponse> listarPorSerie(@PathVariable Long serieId) {
        return registroCargaService.listarPorSerie(serieId);
    }

    @GetMapping("/usuario/{usuarioId}/exercicio")
    public List<RegistroCargaResponse> listarPorExercicio(@PathVariable Long usuarioId,
                                                          @RequestParam String nome) {
        return registroCargaService.listarPorExercicio(usuarioId, nome);
    }

    @DeleteMapping("/{id}")
    public void deletar(@PathVariable Long id) {
        registroCargaService.deletar(id);
    }
}