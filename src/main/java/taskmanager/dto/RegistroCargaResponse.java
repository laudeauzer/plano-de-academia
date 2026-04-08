package taskmanager.dto;

import java.time.LocalDateTime;

public class RegistroCargaResponse {

    private Long id;
    private Long serieId;
    private String nomeExercicio;
    private Double cargaKg;
    private Integer repeticoes;
    private Integer series;
    private LocalDateTime registradoEm;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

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

    public LocalDateTime getRegistradoEm() { return registradoEm; }
    public void setRegistradoEm(LocalDateTime registradoEm) { this.registradoEm = registradoEm; }
}