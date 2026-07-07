import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUsuario } from '../api/usuariosApi';
import './Login.css';

export default function Login() {
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!login || !senha) {
      setErro('Por favor, preencha todos os campos.');
      return;
    }

    setCarregando(true);
    setErro('');

    try {
      const response = await loginUsuario(login, senha);
      // Salva os dados do usuário logado no localStorage
      localStorage.setItem('user', JSON.stringify(response.data));
      // Dispara um evento personalizado para atualizar a navbar imediatamente
      window.dispatchEvent(new Event('authChange'));
      navigate('/');
    } catch (err) {
      console.error(err);
      setErro(err.response?.data?.message || 'Login ou senha incorretos.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <span className="login-logo">🎓</span>
          <h2>Acesse o EduConnect</h2>
          <p>Insira suas credenciais para continuar</p>
        </div>

        {erro && <div className="login-error-alert">{erro}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="login">E-mail ou Login</label>
            <input
              type="text"
              id="login"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              placeholder="Digite seu e-mail ou 'adm'"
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
              placeholder="Sua senha"
              disabled={carregando}
            />
          </div>

          <button type="submit" className="btn-login" disabled={carregando}>
            {carregando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div className="login-footer">
          <p>
            Não tem uma conta? <Link to="/cadastro">Criar Conta</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
