package taskmanager.service;

import taskmanager.dto.UsuarioLoginRequest;
import taskmanager.dto.UsuarioLoginResponse;
import taskmanager.dto.UsuarioRequest;
import taskmanager.dto.UsuarioResponse;
import taskmanager.dto.UsuarioVerificacaoRequest;
import taskmanager.model.Usuario;
import taskmanager.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

@Service
public class UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private EmailService emailService;

    public UsuarioResponse criar(UsuarioRequest request) {
        Usuario usuario = new Usuario();
        usuario.setNome(request.getNome());
        usuario.setEmail(request.getEmail());
        usuario.setSenha(request.getSenha());

        Usuario salvo = usuarioRepository.save(usuario);
        return toResponse(salvo);
    }

    public void registrar(UsuarioRequest request) {
        if (usuarioRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Já existe um usuário com esse email");
        }

        String codigo = gerarCodigoVerificacao();

        Usuario usuario = new Usuario();
        usuario.setNome(request.getNome());
        usuario.setEmail(request.getEmail());
        usuario.setSenha(request.getSenha());
        usuario.setVerificado(false);
        usuario.setCodigoVerificacao(codigo);
        usuario.setCodigoExpiraEm(LocalDateTime.now().plusMinutes(10));

        usuarioRepository.save(usuario);

        emailService.enviarCodigo(usuario.getEmail(), codigo);
    }

    public void verificarCodigo(UsuarioVerificacaoRequest request) {
        Usuario usuario = usuarioRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        if (usuario.getCodigoExpiraEm() == null || usuario.getCodigoExpiraEm().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Código expirado");
        }

        if (usuario.getCodigoVerificacao() == null || !usuario.getCodigoVerificacao().equals(request.getCodigo())) {
            throw new RuntimeException("Código inválido");
        }

        usuario.setVerificado(true);
        usuario.setCodigoVerificacao(null);
        usuario.setCodigoExpiraEm(null);

        usuarioRepository.save(usuario);
    }

    public List<UsuarioResponse> listarTodos() {
        return usuarioRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public UsuarioResponse buscarPorId(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        return toResponse(usuario);
    }

    public UsuarioResponse atualizar(Long id, UsuarioRequest request) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        usuario.setNome(request.getNome());
        usuario.setEmail(request.getEmail());
        usuario.setSenha(request.getSenha());

        Usuario atualizado = usuarioRepository.save(usuario);
        return toResponse(atualizado);
    }

    public void deletar(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        usuarioRepository.delete(usuario);
    }

    public UsuarioLoginResponse login(UsuarioLoginRequest request) {
        Usuario usuario = usuarioRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Email ou senha inválidos"));

        if (!usuario.getSenha().equals(request.getSenha())) {
            throw new RuntimeException("Email ou senha inválidos");
        }

        if (!Boolean.TRUE.equals(usuario.getVerificado())) {
            throw new RuntimeException("Você precisa verificar seu email antes de entrar");
        }

        return toLoginResponse(usuario);
    }

    private String gerarCodigoVerificacao() {
        Random random = new Random();
        int numero = 100000 + random.nextInt(900000);
        return String.valueOf(numero);
    }

    private UsuarioResponse toResponse(Usuario usuario) {
        return new UsuarioResponse(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail()
        );
    }

    private UsuarioLoginResponse toLoginResponse(Usuario usuario) {
        UsuarioLoginResponse response = new UsuarioLoginResponse();
        response.setId(usuario.getId());
        response.setNome(usuario.getNome());
        response.setEmail(usuario.getEmail());
        return response;
    }
}