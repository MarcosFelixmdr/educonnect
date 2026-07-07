import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createUsuario } from '../api/usuariosApi';
import './Cadastro.css';

export default function Cadastro() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [tipo, setTipo] = useState('APRENDIZ');
  const [bio, setBio] = useState('');
  const [areaAtuacao, setAreaAtuacao] = useState('');
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [carregando, setCarregando] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nome || !email || !senha) {
      setErro('Nome, e-mail e senha são obrigatórios.');
      return;
    }

    setCarregando(true);
    setErro('');
    setSucesso('');

    try {
      await createUsuario({
        nome,
        email,
        senha,
        tipo,
        bio,
        areaAtuacao,
      });

      setSucesso('Conta criada com sucesso! Redirecionando para login...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      console.error(err);
      setErro(err.response?.data?.message || 'Erro ao criar conta. Verifique os dados ou se o e-mail já existe.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="cadastro-container">
      <div className="cadastro-card">
        <div className="cadastro-header">
          <span className="cadastro-logo">🎓</span>
          <h2>Criar uma Conta</h2>
          <p>Cadastre-se na plataforma EduConnect</p>
        </div>

        {erro && <div className="cadastro-error-alert">{erro}</div>}
        {sucesso && <div className="cadastro-success-alert">{sucesso}</div>}

        <form onSubmit={handleSubmit} className="cadastro-form">
          <div className="form-group">
            <label htmlFor="nome">Nome Completo</label>
            <input
              type="text"
              id="nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Digite seu nome completo"
              disabled={carregando}
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">E-mail</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu.email@exemplo.com"
              disabled={carregando}
            />
          </div>

          <div className="form-group">
            <label htmlFor="senha">Senha</label>
            <input
              type="password"
              id="senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Crie uma senha de acesso"
              disabled={carregando}
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="tipo">Eu sou:</label>
              <select
                id="tipo"
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                disabled={carregando}
              >
                <option value="APRENDIZ">Aprendiz (Estudante)</option>
                <option value="EDUCADOR">Educador (Professor/Mentor)</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="areaAtuacao">Área de Atuação / Interesse</label>
              <input
                type="text"
                id="areaAtuacao"
                value={areaAtuacao}
                onChange={(e) => setAreaAtuacao(e.target.value)}
                placeholder="Ex: Tecnologia, Idiomas..."
                disabled={carregando}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="bio">Biografia / Descrição Curta</label>
            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Fale um pouco sobre você e seus objetivos"
              disabled={carregando}
              rows={3}
            />
          </div>

          <button type="submit" className="btn-cadastro" disabled={carregando}>
            {carregando ? 'Criando Conta...' : 'Cadastrar'}
          </button>
        </form>

        <div className="cadastro-footer">
          <p>
            Já possui uma conta? <Link to="/login">Fazer Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
