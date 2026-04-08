package taskmanager.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import taskmanager.dto.SerieRequest;
import taskmanager.dto.SerieResponse;
import taskmanager.service.SerieService;

import java.util.List;

@RestController
@RequestMapping("/series")
@CrossOrigin(origins = "*")
public class SerieController {

    @Autowired
    private SerieService serieService;

    @PostMapping("/usuario/{usuarioId}")
    public SerieResponse criar(@PathVariable Long usuarioId, @RequestBody SerieRequest request) {
        return serieService.criar(usuarioId, request);
    }

    @GetMapping
    public List<SerieResponse> listarTodas() {
        return serieService.listarTodas();
    }

    @GetMapping("/{id}")
    public SerieResponse buscarPorId(@PathVariable Long id) {
        return serieService.buscarPorId(id);
    }

    @GetMapping("/usuario/{usuarioId}")
    public List<SerieResponse> listarPorUsuario(@PathVariable Long usuarioId) {
        return serieService.listarPorUsuario(usuarioId);
    }

    @PutMapping("/{id}")
    public SerieResponse atualizar(@PathVariable Long id, @RequestBody SerieRequest request) {
        return serieService.atualizar(id, request);
    }

    // NOVO: marcar treino como concluído ou não concluído
    @PatchMapping("/{id}/concluir")
    public SerieResponse concluir(@PathVariable Long id, @RequestParam boolean concluido) {
        return serieService.concluir(id, concluido);
    }

    @DeleteMapping("/{id}")
    public void deletar(@PathVariable Long id) {
        serieService.deletar(id);
    }
}