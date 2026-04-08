package taskmanager.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import taskmanager.dto.TreinoIaRequest;
import taskmanager.dto.TreinoIaResponse;
import taskmanager.service.IaService;

@RestController
@RequestMapping("/ia")
@CrossOrigin(origins = "*")
public class IaController {

    private final IaService iaService;

    public IaController(IaService iaService) {
        this.iaService = iaService;
    }

    @PostMapping("/gerar-treino")
    public ResponseEntity<TreinoIaResponse> gerarTreino(@RequestBody TreinoIaRequest request) {
        TreinoIaResponse response = iaService.gerarTreino(request);
        return ResponseEntity.ok(response);
    }
}