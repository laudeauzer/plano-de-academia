package taskmanager.dto;

import java.util.List;

public record TreinoIaResponse(
        List<SerieIaResponse> series
) {
}