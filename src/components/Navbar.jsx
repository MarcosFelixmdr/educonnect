import { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useNotificacoes } from '../hooks/useNotificacoes';
import './Navbar.css';

export default function Navbar() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  const { notificacoes, total, limpar } = useNotificacoes();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const handleAuth = () => {
      const storedUser = localStorage.getItem('user');
      setUser(storedUser ? JSON.parse(storedUser) : null);
    };

    handleAuth();
    window.addEventListener('authChange', handleAuth);
    return () => window.removeEventListener('authChange', handleAuth);
  }, []);

  
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('authChange'));
    closeMenu();
    navigate('/');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/cursos?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
    closeMenu();
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <NavLink to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="navbar-logo">🎓</span>
          <span className="navbar-name">Edu<span className="navbar-name-accent">Connect</span></span>
        </NavLink>

        <button
          className={`navbar-hamburger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          <span />
          <span />
          <span />
        </button>

        <ul className={`navbar-links ${menuOpen ? 'navbar-links-open' : ''}`}>
          <li>
            <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={closeMenu}>
              Início
            </NavLink>
          </li>
          <li>
            <NavLink to="/usuarios" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={closeMenu}>
              Usuários
            </NavLink>
          </li>
          <li>
            <NavLink to="/cursos" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={closeMenu}>
              Cursos
            </NavLink>
          </li>
          <li>
            <NavLink to="/matriculas" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={closeMenu}>
              Matrículas
            </NavLink>
          </li>
          <li>
            <NavLink to="/sobre" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={closeMenu}>
              Sobre
            </NavLink>
          </li>
        </ul>

        <div className="navbar-right">
          <form onSubmit={handleSearchSubmit} className="navbar-search-form">
            <input
              type="text"
              placeholder="Buscar cursos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="navbar-search-input"
            />
            <button type="submit" className="navbar-search-btn" title="Buscar">🔍</button>
          </form>

          {}
          {user && (
            <div className="navbar-notif-wrapper" ref={notifRef}>
              <button
                className="navbar-notif-btn"
                onClick={() => setNotifOpen((o) => !o)}
                title="Notificações"
                aria-label="Notificações"
              >
                🔔
                {total > 0 && <span className="navbar-notif-badge">{total}</span>}
              </button>

              {notifOpen && (
                <div className="navbar-notif-panel">
                  <div className="navbar-notif-header">
                    <span>🔔 Notificações</span>
                    {total > 0 && (
                      <button className="navbar-notif-clear" onClick={limpar}>Limpar</button>
                    )}
                  </div>
                  {notificacoes.length === 0 ? (
                    <p className="navbar-notif-empty">Nenhuma notificação no momento.</p>
                  ) : (
                    <ul className="navbar-notif-list">
                      {notificacoes.map((n) => (
                        <li key={n.id} className={`navbar-notif-item navbar-notif-${n.tipo}`}>
                          <span className="navbar-notif-icon">{n.icone}</span>
                          <div>
                            <p className="navbar-notif-title">{n.titulo}</p>
                            <p className="navbar-notif-msg">{n.mensagem}</p>
                            {n.link && (
                              <button
                                className="navbar-notif-link"
                                onClick={() => { navigate(n.link); setNotifOpen(false); }}
                              >
                                Ver mais →
                              </button>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}

          <button className="theme-toggle-btn" onClick={toggleTheme} title="Alternar Modo Escuro/Claro">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          {user ? (
            <div className="user-menu">
              <NavLink to="/perfil" className="user-greeting" title="Editar meu perfil" onClick={closeMenu}>
                {user.foto && <img src={user.foto} alt="Avatar" className="nav-avatar" />}
                <span>Olá, {user.nome.split(' ')[0]}</span>
              </NavLink>
              <button className="btn-logout" onClick={handleLogout}>Sair</button>
            </div>
          ) : (
            <div className="user-auth-links">
              <NavLink to="/login" className="btn-login-nav" onClick={closeMenu}>Entrar</NavLink>
              <NavLink to="/cadastro" className="btn-signup-nav" onClick={closeMenu}>Criar Conta</NavLink>
            </div>
          )}

          <div className="navbar-ods">
            <span className="ods-badge">🌍 ODS 4</span>
          </div>
        </div>
      </div>
    </nav>
  );
}

