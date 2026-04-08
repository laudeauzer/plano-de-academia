package taskmanager.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import taskmanager.dto.SerieRequest;
import taskmanager.dto.SerieResponse;
import taskmanager.model.Serie;
import taskmanager.model.Usuario;
import taskmanager.repository.SerieRepository;
import taskmanager.repository.UsuarioRepository;
import java.time.LocalDateTime;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class SerieService {

    @Autowired
    private SerieRepository serieRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    public SerieResponse criar(Long usuarioId, SerieRequest request) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        Serie serie = new Serie();
        serie.setNomeTreino(request.getNomeTreino());
        serie.setDiaSemana(request.getDiaSemana());
        serie.setGrupoMuscular(request.getGrupoMuscular());
        serie.setTipoTreino(request.getTipoTreino());
        serie.setExercicios(request.getExercicios());
        serie.setObservacao(request.getObservacao());
        serie.setUsuario(usuario);

        Serie salva = serieRepository.save(serie);
        return converterParaResponse(salva);
    }

    public List<SerieResponse> listarTodas() {
        return serieRepository.findAll()
                .stream()
                .map(this::converterParaResponse)
                .collect(Collectors.toList());
    }

    public List<SerieResponse> listarPorUsuario(Long usuarioId) {
        return serieRepository.findByUsuarioId(usuarioId)
                .stream()
                .map(this::converterParaResponse)
                .collect(Collectors.toList());
    }

    public SerieResponse concluir(Long id, boolean concluido) {
        Serie serie = serieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Série não encontrada"));

        serie.setConcluido(concluido);
        serie.setDataConclusao(concluido ? LocalDateTime.now() : null);

        return converterParaResponse(serieRepository.save(serie));
    }


    public SerieResponse atualizar(Long id, SerieRequest request) {
        Serie serie = serieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Série não encontrada"));

        serie.setNomeTreino(request.getNomeTreino());
        serie.setDiaSemana(request.getDiaSemana());
        serie.setGrupoMuscular(request.getGrupoMuscular());
        serie.setTipoTreino(request.getTipoTreino());
        serie.setExercicios(request.getExercicios());
        serie.setObservacao(request.getObservacao());

        Serie atualizada = serieRepository.save(serie);
        return converterParaResponse(atualizada);
    }

    public void deletar(Long id) {
        Serie serie = serieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Série não encontrada"));

        serieRepository.delete(serie);
    }

    public SerieResponse buscarPorId(Long id) {
        Serie serie = serieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Série não encontrada"));
        return converterParaResponse(serie);
    }

    private SerieResponse converterParaResponse(Serie serie) {
        SerieResponse response = new SerieResponse();
        response.setId(serie.getId());
        response.setNomeTreino(serie.getNomeTreino());
        response.setDiaSemana(serie.getDiaSemana());
        response.setGrupoMuscular(serie.getGrupoMuscular());
        response.setTipoTreino(serie.getTipoTreino());
        response.setExercicios(serie.getExercicios());
        response.setObservacao(serie.getObservacao());
        response.setUsuarioId(serie.getUsuario().getId());
        response.setConcluido(serie.getConcluido());
        response.setDataConclusao(serie.getDataConclusao());
        return response;
    }
}