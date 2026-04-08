package taskmanager.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import taskmanager.dto.RegistroCargaRequest;
import taskmanager.dto.RegistroCargaResponse;
import taskmanager.model.RegistroCarga;
import taskmanager.model.Serie;
import taskmanager.model.Usuario;
import taskmanager.repository.RegistroCargaRepository;
import taskmanager.repository.SerieRepository;
import taskmanager.repository.UsuarioRepository;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RegistroCargaService {

    @Autowired
    private RegistroCargaRepository registroCargaRepository;

    @Autowired
    private SerieRepository serieRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    public RegistroCargaResponse registrar(Long usuarioId, RegistroCargaRequest request) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        Serie serie = serieRepository.findById(request.getSerieId())
                .orElseThrow(() -> new RuntimeException("Série não encontrada"));

        RegistroCarga registro = new RegistroCarga();
        registro.setUsuario(usuario);
        registro.setSerie(serie);
        registro.setNomeExercicio(request.getNomeExercicio());
        registro.setCargaKg(request.getCargaKg());
        registro.setRepeticoes(request.getRepeticoes());
        registro.setSeries(request.getSeries());

        return toResponse(registroCargaRepository.save(registro));
    }

    public List<RegistroCargaResponse> listarPorUsuario(Long usuarioId) {
        return registroCargaRepository.findByUsuarioIdOrderByRegistradoEmDesc(usuarioId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<RegistroCargaResponse> listarPorSerie(Long serieId) {
        return registroCargaRepository.findBySerieIdOrderByRegistradoEmDesc(serieId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<RegistroCargaResponse> listarPorExercicio(Long usuarioId, String nomeExercicio) {
        return registroCargaRepository
                .findByUsuarioIdAndNomeExercicioIgnoreCaseOrderByRegistradoEmDesc(usuarioId, nomeExercicio)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public void deletar(Long id) {
        registroCargaRepository.deleteById(id);
    }

    private RegistroCargaResponse toResponse(RegistroCarga r) {
        RegistroCargaResponse res = new RegistroCargaResponse();
        res.setId(r.getId());
        res.setSerieId(r.getSerie() != null ? r.getSerie().getId() : null);
        res.setNomeExercicio(r.getNomeExercicio());
        res.setCargaKg(r.getCargaKg());
        res.setRepeticoes(r.getRepeticoes());
        res.setSeries(r.getSeries());
        res.setRegistradoEm(r.getRegistradoEm());
        return res;
    }
}