package taskmanager.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import taskmanager.model.RegistroCarga;

import java.util.List;

public interface RegistroCargaRepository extends JpaRepository<RegistroCarga, Long> {

    List<RegistroCarga> findByUsuarioIdOrderByRegistradoEmDesc(Long usuarioId);

    List<RegistroCarga> findBySerieIdOrderByRegistradoEmDesc(Long serieId);

    List<RegistroCarga> findByUsuarioIdAndNomeExercicioIgnoreCaseOrderByRegistradoEmDesc(Long usuarioId, String nomeExercicio);
}