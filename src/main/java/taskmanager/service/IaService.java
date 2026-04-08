package taskmanager.service;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.converter.BeanOutputConverter;
import org.springframework.stereotype.Service;
import taskmanager.dto.TreinoIaRequest;
import taskmanager.dto.TreinoIaResponse;

@Service
public class IaService {

    private final ChatClient chatClient;

    public IaService(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    public TreinoIaResponse gerarTreino(TreinoIaRequest request) {
        BeanOutputConverter<TreinoIaResponse> converter =
                new BeanOutputConverter<>(TreinoIaResponse.class);

        String prompt = """
        Você é um personal trainer experiente e especialista em musculação, hipertrofia e condicionamento físico.

        Monte um plano de treino semanal COMPLETO em português do Brasil com base nestas informações:

        Objetivo: %s
        Nível: %s
        Dias por semana: %d
        Restrições físicas ou lesões: %s
        Observações do aluno: %s

        REGRAS OBRIGATÓRIAS — siga todas sem exceção:

        1. Gere exatamente %d dias de treino, um por elemento na lista.
        2. Use os dias da semana em português (Segunda, Terça, Quarta...).
        3. Distribua os grupos musculares de forma inteligente, com dias de descanso bem posicionados.
        4. Preencha nomeTreino como "Treino A", "Treino B", "Treino C", etc.
        5. Preencha tipoTreino como "A", "B", "C", etc.
        6. Preencha grupoMuscular com os músculos trabalhados (ex: "Peito e Tríceps").
                7. Em exercicios, liste TODOS os exercícios com séries e repetições.
              
                       REGRRA DE QUANTIDADE DE EXERCÍCIOS:
                       - Se o treino for de APENAS UM grupo muscular (ex: "Peito" ou "Ombro"):
                       Inclua NO MÍNIMO 5 exercícios para esse grupo muscular.
                       - Se o treino for de DOIS grupos musculares (ex: "Peito e Tríceps"):
                       Inclua de 4 a 5 exercícios para o grupo muscular principal e de 2 a 3 exercícios para o grupo secundário.
                       - Se houver mais de dois grupos musculares:
                       Distribua os exercícios de forma equilibrada, garantindo pelo menos 2 exercícios por grupo.
                
                       Exemplo correto:
                       "Supino reto 4x10, Supino inclinado 3x12, Crucifixo 3x15, Crossover 3x12, Tríceps pulley 4x12, Tríceps testa 3x10"
                
                       NÃO inclua peso ou carga. Apenas nome do exercício, séries e repetições.
        8. Em observacao, escreva orientações úteis sobre o treino daquele dia — tempo de descanso, dicas de execução ou aviso sobre músculo envolvido.
           Exemplo: "Descanso de 60 a 90 segundos entre séries. Priorize a amplitude no supino. Não trave o cotovelo no tríceps."
        9. Não use quebra de linha dentro dos valores dos campos.
        10. Não use caracteres \\r ou \\n dentro dos campos.
        11. Não use markdown, não coloque ```json, não escreva nada fora do JSON.
        12. Retorne apenas JSON válido e puro.

        %s
        """.formatted(
                request.objetivo(),
                request.nivel(),
                request.diasPorSemana(),
                request.restricoes(),
                request.observacoes(),
                request.diasPorSemana(),
                converter.getFormat()
        );

        String resposta = chatClient.prompt()
                .user(prompt)
                .call()
                .content();

        if (resposta == null || resposta.isBlank()) {
            throw new RuntimeException("A IA não retornou conteúdo.");
        }

        resposta = resposta
                .replace("```json", "")
                .replace("```", "")
                .replace("\r", " ")
                .replace("\n", " ")
                .trim();

        // Garante que pega apenas o bloco JSON, ignorando texto extra antes/depois
        int inicio = resposta.indexOf('{');
        int fim = resposta.lastIndexOf('}');
        if (inicio != -1 && fim != -1 && fim > inicio) {
            resposta = resposta.substring(inicio, fim + 1);
        }

        return converter.convert(resposta);
    }
}