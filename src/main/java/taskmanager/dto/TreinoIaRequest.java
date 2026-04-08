package taskmanager.dto;

public record TreinoIaRequest(
        String objetivo,
        String nivel,
        int diasPorSemana,
        String restricoes,
        String observacoes
) {
}