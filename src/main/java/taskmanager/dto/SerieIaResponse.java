package taskmanager.dto;

public record SerieIaResponse(
        String nomeTreino,
        String diaSemana,
        String grupoMuscular,
        String tipoTreino,
        String exercicios,
        String observacao
) {
}