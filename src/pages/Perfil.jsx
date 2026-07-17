import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { updateUsuario, getConquistasByUsuario, uploadArquivo, getUsuarioById } from '../api/usuariosApi';
import { BASE_URL } from '../api/axios';
import './Perfil.css';

const tipoLabel = {
  ADMIN: { label: '🛡️ Administrador', cls: 'badge-purple' },
  EDUCADOR: { label: '👨‍🏫 Educador', cls: 'badge-blue' },
  APRENDIZ: { label: '👨‍🎓 Aprendiz', cls: 'badge-teal' },
};

const calcNivel = (xp) => {
  if (xp < 100) return { nivel: 1, titulo: 'Iniciante', proxXp: 100 };
  if (xp < 250) return { nivel: 2, titulo: 'Explorador', proxXp: 250 };
  if (xp < 500) return { nivel: 3, titulo: 'Estudante', proxXp: 500 };
  if (xp < 1000) return { nivel: 4, titulo: 'Dedicado', proxXp: 1000 };
  if (xp < 2000) return { nivel: 5, titulo: 'Especialista', proxXp: 2000 };
  return { nivel: 6, titulo: 'Mestre', proxXp: xp };
};

export default function Perfil() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ nome: '', email: '', bio: '', areaAtuacao: '', foto: '', senha: '', confirmSenha: '', senhaAtual: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [conquistas, setConquistas] = useState([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) { navigate('/login'); return; }
    const u = JSON.parse(stored);
    setUser(u);
    setForm({ nome: u.nome || '', email: u.email || '', bio: u.bio || '', areaAtuacao: u.areaAtuacao || '', foto: u.foto || '', senha: '', confirmSenha: '', senhaAtual: '' });

    if (u.id) {
      getUsuarioById(u.id)
        .then(res => {
          const freshUser = { ...u, ...res.data };
          localStorage.setItem('user', JSON.stringify(freshUser));
          setUser(freshUser);
          setForm({
            nome: freshUser.nome || '',
            email: freshUser.email || '',
            bio: freshUser.bio || '',
            areaAtuacao: freshUser.areaAtuacao || '',
            foto: freshUser.foto || '',
            senha: '',
            confirmSenha: '',
            senhaAtual: ''
          });
        })
        .catch(() => {});
    }

    if (u.id && u.tipo === 'APRENDIZ') {
      getConquistasByUsuario(u.id)
        .then(res => setConquistas(res.data || []))
        .catch(() => setConquistas([]));
    }
  }, [navigate]);

  useEffect(() => {
    const handleAuthChange = () => {
      const stored = localStorage.getItem('user');
      if (stored) {
        try {
          const u = JSON.parse(stored);
          setUser(u);
          if (u.id && u.tipo === 'APRENDIZ') {
            getConquistasByUsuario(u.id)
              .then(res => setConquistas(res.data || []))
              .catch(() => {});
          }
        } catch {}
      }
    };
    window.addEventListener('authChange', handleAuthChange);
    return () => window.removeEventListener('authChange', handleAuthChange);
  }, []);



  const handleFotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('A imagem deve ter no máximo 5MB.');
      return;
    }

    try {
      setUploadingPhoto(true);
      setError('');
      const res = await uploadArquivo(file);
      const url = `${BASE_URL}${res.data.url}`;
      setForm((prev) => ({ ...prev, foto: url }));
    } catch {
      setError('Erro ao fazer upload da foto. Tente novamente.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (form.senha) {
      if (!form.senhaAtual) {
        setError('Informe sua senha atual para alterar a senha.');
        return;
      }
      if (form.senhaAtual !== user.senha) {
        setError('Senha atual incorreta.');
        return;
      }
      if (form.senha !== form.confirmSenha) {
        setError('A nova senha e a confirmação não coincidem.');
        return;
      }
      if (form.senha.length < 6) {
        setError('A nova senha deve ter no mínimo 6 caracteres.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        nome: form.nome,
        email: form.email,
        tipo: user.tipo,
        bio: form.bio,
        areaAtuacao: form.areaAtuacao,
        foto: form.foto,
        ...(form.senha ? { senha: form.senha } : {}),
      };

      const res = await updateUsuario(user.id, payload);
      const updated = { ...user, ...res.data, foto: res.data.foto || '' };
      localStorage.setItem('user', JSON.stringify(updated));
      window.dispatchEvent(new Event('authChange'));
      setUser(updated);
      setForm(f => ({ ...f, senha: '', confirmSenha: '', senhaAtual: '' }));
      setSuccess('Perfil atualizado com sucesso! ✅');
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao atualizar perfil.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return null;

  const info = tipoLabel[user.tipo] || { label: user.tipo, cls: 'badge-muted' };
  const initials = (user.nome || '?').split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase();

  const xp = user.xp || 0;
  const nivelInfo = calcNivel(xp);
  const xpPct = nivelInfo.nivel >= 6 ? 100 : Math.min(100, Math.round((xp / nivelInfo.proxXp) * 100));

  return (
    <div className="perfil-page">
      <div className="perfil-container">

        {}
        <aside className="perfil-sidebar">
          <div className="perfil-avatar-wrapper">
            {form.foto ? (
              <img src={form.foto} alt={user.nome} className="perfil-avatar-img" />
            ) : (
              <div className="perfil-avatar-placeholder">{uploadingPhoto ? '⏳' : initials}</div>
            )}
            <label htmlFor="foto-upload" className={`perfil-photo-label ${uploadingPhoto ? 'uploading' : ''}`}>
              {uploadingPhoto ? 'Enviando...' : '📷 Alterar Foto'}
            </label>
            {form.foto && !uploadingPhoto && (
              <button
                type="button"
                className="perfil-photo-remove"
                onClick={() => setForm(prev => ({ ...prev, foto: '' }))}
              >
                ❌ Remover Foto
              </button>
            )}
            <input
              id="foto-upload"
              type="file"
              accept="image/*"
              onChange={handleFotoChange}
              disabled={uploadingPhoto}
              style={{ display: 'none' }}
            />
          </div>
          <h2 className="perfil-name">{user.nome}</h2>
          <span className={`badge ${info.cls} perfil-badge`}>{info.label}</span>
          {user.bio && <p className="perfil-bio">{user.bio}</p>}
          {user.areaAtuacao && (
            <div className="perfil-field">
              <span className="perfil-field-icon">💼</span>
              <span>{user.areaAtuacao}</span>
            </div>
          )}
          <div className="perfil-field">
            <span className="perfil-field-icon">✉️</span>
            <span>{user.email}</span>
          </div>

          {}
          {user.tipo === 'APRENDIZ' && (
            <div className="perfil-xp-section">
              <div className="perfil-xp-header">
                <span className="perfil-xp-nivel">Nível {nivelInfo.nivel} — {nivelInfo.titulo}</span>
                <span className="perfil-xp-value">⚡ {xp} XP</span>
              </div>
              <div className="perfil-xp-bar-wrapper" title={`${xp} / ${nivelInfo.proxXp} XP`}>
                <div className="perfil-xp-bar" style={{ width: `${xpPct}%` }} />
              </div>
              <span className="perfil-xp-desc">
                {nivelInfo.nivel < 6 ? `${nivelInfo.proxXp - xp} XP para o próximo nível` : 'Nível máximo atingido! 🏆'}
              </span>
            </div>
          )}
        </aside>

        {}
        <main className="perfil-main">
          <div className="perfil-header">
            <h1 className="perfil-title">✏️ Editar Perfil</h1>
            <p className="perfil-subtitle">Atualize suas informações pessoais</p>
          </div>

          <form onSubmit={handleSubmit} className="perfil-form">
            {success && <div className="perfil-alert perfil-alert-success">{success}</div>}
            {error   && <div className="perfil-alert perfil-alert-error">{error}</div>}

            <div className="perfil-form-section">
              <h3>Informações Básicas</h3>
              <div className="perfil-form-row">
                <div className="form-group">
                  <label>Nome Completo *</label>
                  <input
                    value={form.nome}
                    onChange={e => setForm({ ...form, nome: e.target.value })}
                    required
                    placeholder="Seu nome completo"
                  />
                </div>
                <div className="form-group">
                  <label>E-mail *</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    required
                    placeholder="seu@email.com"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Área de Atuação</label>
                <input
                  value={form.areaAtuacao}
                  onChange={e => setForm({ ...form, areaAtuacao: e.target.value })}
                  placeholder="Ex: Tecnologia, Educação, Saúde..."
                />
              </div>
              <div className="form-group">
                <label>Bio</label>
                <textarea
                  value={form.bio}
                  onChange={e => setForm({ ...form, bio: e.target.value })}
                  placeholder="Conte um pouco sobre você..."
                  rows={4}
                />
              </div>
            </div>

            <div className="perfil-form-section">
              <h3>🔒 Alterar Senha</h3>
              <p className="perfil-section-hint">Para alterar sua senha, confirme a senha atual e informe a nova senha.</p>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label>Senha Atual *</label>
                <input
                  type="password"
                  value={form.senhaAtual}
                  onChange={e => setForm({ ...form, senhaAtual: e.target.value })}
                  placeholder="Confirme sua senha atual"
                  autoComplete="current-password"
                />
              </div>
              <div className="perfil-form-row">
                <div className="form-group">
                  <label>Nova Senha</label>
                  <input
                    type="password"
                    value={form.senha}
                    onChange={e => setForm({ ...form, senha: e.target.value })}
                    placeholder="Nova senha (mín. 6 caracteres)"
                    autoComplete="new-password"
                  />
                </div>
                <div className="form-group">
                  <label>Confirmar Nova Senha</label>
                  <input
                    type="password"
                    value={form.confirmSenha}
                    onChange={e => setForm({ ...form, confirmSenha: e.target.value })}
                    placeholder="Repita a nova senha"
                    autoComplete="new-password"
                  />
                </div>
              </div>
            </div>

            <div className="perfil-form-actions">
              <button type="button" className="btn-perfil-cancel" onClick={() => navigate(-1)}>
                ← Voltar
              </button>
              <button type="submit" className="btn-perfil-save" disabled={submitting}>
                {submitting ? 'Salvando...' : '💾 Salvar Alterações'}
              </button>
            </div>
          </form>

          {}
          {user.tipo === 'APRENDIZ' && (
            <div className="perfil-conquistas-section">
              <h3 className="perfil-conquistas-title">🏅 Conquistas</h3>
              {conquistas.length === 0 ? (
                <p className="perfil-conquistas-empty">
                  Você ainda não possui conquistas. Complete cursos, aulas e avaliações para ganhar!
                </p>
              ) : (
                <div className="perfil-conquistas-grid">
                  {conquistas.map((c) => (
                    <div key={c.id} className="perfil-conquista-card">
                      <span className="perfil-conquista-icon">{c.icone}</span>
                      <div className="perfil-conquista-info">
                        <strong className="perfil-conquista-titulo">{c.titulo}</strong>
                        <p className="perfil-conquista-desc">{c.descricao}</p>
                        <span className="perfil-conquista-date">
                          {new Date(c.dataConquista).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>

      </div>
    </div>
  );
}
