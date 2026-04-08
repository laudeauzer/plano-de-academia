package taskmanager.dto;

public class RegistroCargaRequest {

    private Long serieId;
    private String nomeExercicio;
    private Double cargaKg;
    private Integer repeticoes;
    private Integer series;

    public Long getSerieId() { return serieId; }
    public void setSerieId(Long serieId) { this.serieId = serieId; }

    public String getNomeExercicio() { return nomeExercicio; }
    public void setNomeExercicio(String nomeExercicio) { this.nomeExercicio = nomeExercicio; }

    public Double getCargaKg() { return cargaKg; }
    public void setCargaKg(Double cargaKg) { this.cargaKg = cargaKg; }

    public Integer getRepeticoes() { return repeticoes; }
    public void setRepeticoes(Integer repeticoes) { this.repeticoes = repeticoes; }

    public Integer getSeries() { return series; }
    public void setSeries(Integer series) { this.series = series; }
}