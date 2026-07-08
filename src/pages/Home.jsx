import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';
import { getUsuarios } from '../api/usuariosApi';
import { getCursos } from '../api/cursosApi';
import { getMatriculas } from '../api/matriculasApi';
import './Home.css';

const stats = [
  { icon: '🎓', label: 'Educadores', desc: 'Profissionais cadastrados' },
  { icon: '📚', label: 'Cursos', desc: 'Disponíveis na plataforma' },
  { icon: '✏️', label: 'Matrículas', desc: 'Conexões criadas' },
];

const features = [
  {
    icon: '👤',
    title: 'Gestão de Usuários',
    desc: 'Cadastre educadores e aprendizes adultos. Gerencie perfis, áreas de atuação e tipos de acesso.',
    link: '/usuarios',
    label: 'Gerenciar Usuários',
  },
  {
    icon: '📖',
    title: 'Catálogo de Cursos',
    desc: 'Crie e gerencie cursos de qualificação profissional. Defina nível, carga horária e categoria.',
    link: '/cursos',
    label: 'Ver Cursos',
  },
  {
    icon: '📋',
    title: 'Matrículas',
    desc: 'Conecte aprendizes a cursos. Acompanhe o status de cada inscrição em tempo real.',
    link: '/matriculas',
    label: 'Ver Matrículas',
  },
];

const ods = [
  { num: '4.3', text: 'Acesso igualitário à educação técnica, profissional e superior de qualidade' },
  { num: '4.4', text: 'Aumento de jovens e adultos com habilidades para emprego e empreendedorismo' },
  { num: '4.5', text: 'Eliminação das disparidades de gênero e acesso igualitário para pessoas vulneráveis' },
  { num: '4.7', text: 'Educação para o desenvolvimento sustentável e cidadania global' },
];

export default function Home() {
  const [user, setUser] = useState(null);
  const [statsData, setStatsData] = useState({ usuarios: 0, cursos: 0, matriculas: 0 });
  const [loadingStats, setLoadingStats] = useState(false);
  const [userCursos, setUserCursos] = useState([]);
  const [pendingCursosCount, setPendingCursosCount] = useState(0);
  const [pendingMatriculasCount, setPendingMatriculasCount] = useState(0);
  const [chartData, setChartData] = useState({ userTipos: [], cursoStatus: [], educadorMatriculas: [] });

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) {
      try {
        const parsed = JSON.parse(u);
        setUser(parsed);
      } catch {}
    }
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    setLoadingStats(true);
    try {
      const [uRes, cRes, mRes] = await Promise.all([
        getUsuarios(),
        getCursos(),
        getMatriculas()
      ]);

      const totalUsers = uRes.data?.length || 0;
      const totalCourses = cRes.data?.length || 0;
      const totalMatriculas = mRes.data?.length || 0;

      setStatsData({
        usuarios: totalUsers,
        cursos: totalCourses,
        matriculas: totalMatriculas
      });

      const loggedUser = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null;
      if (loggedUser) {
        if (loggedUser.tipo === 'APRENDIZ') {
          const myMatriculas = mRes.data.filter(m => m.aprendizId === loggedUser.id);
          const myCourseIds = myMatriculas.map(m => m.cursoId);
          const myCourses = cRes.data.filter(c => myCourseIds.includes(c.id));
          
          const enriched = myCourses.map(c => {
            const m = myMatriculas.find(mVal => mVal.cursoId === c.id);
            return { ...c, matriculaStatus: m?.status };
          });
          setUserCursos(enriched);
        } else if (loggedUser.tipo === 'EDUCADOR') {
          const myCourses = cRes.data.filter(c => c.educadorId === loggedUser.id);
          const myCourseIds = myCourses.map(c => c.id);
          const pendingMatriculas = mRes.data.filter(m => myCourseIds.includes(m.cursoId) && m.status === 'PENDENTE');
          setPendingMatriculasCount(pendingMatriculas.length);

          const enriched = myCourses.map(c => {
            const countPending = pendingMatriculas.filter(m => m.cursoId === c.id).length;
            return { ...c, pendingMatriculasCount: countPending };
          });
          setUserCursos(enriched);
        } else if (loggedUser.tipo === 'ADMIN') {
          const pending = cRes.data.filter(c => c.status === 'PENDENTE').length;
          setPendingCursosCount(pending);

          
          const educadoresCount = uRes.data.filter(u => u.tipo === 'EDUCADOR').length;
          const aprendizesCount = uRes.data.filter(u => u.tipo === 'APRENDIZ').length;
          const adminCount = uRes.data.filter(u => u.tipo === 'ADMIN').length;

          const ativoCount = cRes.data.filter(c => c.status === 'ATIVO').length;
          const inativoCount = cRes.data.filter(c => c.status === 'INATIVO').length;
          const pendingCCount = cRes.data.filter(c => c.status === 'PENDENTE').length;

          setChartData({
            userTipos: [
              { name: 'Educadores', value: educadoresCount },
              { name: 'Aprendizes', value: aprendizesCount },
              { name: 'Admins', value: adminCount },
            ],
            cursoStatus: [
              { name: 'Ativos', value: ativoCount },
              { name: 'Inativos', value: inativoCount },
              { name: 'Pendentes', value: pendingCCount },
            ],
            educadorMatriculas: [],
          });
        }
      }
    } catch (err) {
      console.error("Erro ao carregar dados do dashboard:", err);
    } finally {
      setLoadingStats(false);
    }
  };

  return (
    <div className="home">
      {user ? (
        <section className="dashboard-section">
          <div className="hero-bg-orb hero-orb-1" />
          <div className="hero-bg-orb hero-orb-2" />
          <div className="dashboard-container">
            <div className="dashboard-header">
              <div className="dashboard-greeting">
                <span className="dashboard-badge">👋 Bem-vindo de volta!</span>
                <h1 className="dashboard-title">Olá, {user.nome}!</h1>
                <p className="dashboard-subtitle">Seu painel educacional EduConnect</p>
              </div>
              <div className="dashboard-avatar-wrapper">
                {user.foto ? (
                  <img src={user.foto} alt={user.nome} className="dashboard-avatar-img" />
                ) : (
                  <div className="dashboard-avatar-placeholder">
                    {user.nome.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
            </div>

            {}
            <div className="dashboard-stats-grid">
              <div className="dash-stat-card">
                <span className="dash-stat-icon">👥</span>
                <div className="dash-stat-info">
                  <span className="dash-stat-value">{statsData.usuarios}</span>
                  <span className="dash-stat-label">Usuários Ativos</span>
                </div>
              </div>
              <div className="dash-stat-card">
                <span className="dash-stat-icon">📚</span>
                <div className="dash-stat-info">
                  <span className="dash-stat-value">{statsData.cursos}</span>
                  <span className="dash-stat-label">Cursos Criados</span>
                </div>
              </div>
              <div className="dash-stat-card">
                <span className="dash-stat-icon">🔗</span>
                <div className="dash-stat-info">
                  <span className="dash-stat-value">{statsData.matriculas}</span>
                  <span className="dash-stat-label">Matrículas Totais</span>
                </div>
              </div>
            </div>

            {}
            {user.tipo === 'APRENDIZ' && (
              <div className="dashboard-role-card">
                <div className="dash-card-header">
                  <h2>📖 Meus Cursos em Andamento</h2>
                  <Link to="/cursos" className="dash-action-link">Explorar Catálogo →</Link>
                </div>
                {userCursos.length === 0 ? (
                  <div className="dash-empty-state">
                    <p>Você ainda não está matriculado em nenhum curso.</p>
                    <Link to="/cursos" className="btn-dash-primary">Encontrar meu primeiro curso</Link>
                  </div>
                ) : (
                  <div className="dash-courses-list">
                    {userCursos.map((c) => (
                      <div key={c.id} className="dash-course-item">
                        <div className="dash-course-meta">
                          <span className="dash-course-title">{c.titulo}</span>
                          <span className="dash-course-category">{c.categoria || 'Qualificação'}</span>
                        </div>
                        <div className="dash-course-actions">
                          <span className="badge badge-success">Matriculado</span>
                          <Link to={`/cursos/${c.id}`} className="btn-dash-sm">Acessar Curso</Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {user.tipo === 'EDUCADOR' && (
              <div className="dashboard-role-card">
                <div className="dash-card-header">
                  <h2>👨‍🏫 Meus Cursos Ministrados</h2>
                  <Link to="/cursos" className="dash-action-link">Gerenciar no Catálogo →</Link>
                </div>

                {pendingMatriculasCount > 0 && (
                  <div className="dash-admin-alert-box" style={{ marginBottom: '1.5rem', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.25)' }}>
                    <span className="dash-admin-alert-icon">⚠️</span>
                    <div>
                      <h3 style={{ color: '#f59e0b', margin: 0, fontWeight: '800', fontSize: '1rem' }}>Pendências de Matrícula</h3>
                      <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                        Você possui <strong>{pendingMatriculasCount}</strong> solicitação(ões) de matrícula pendente(s). Acesse os detalhes do curso correspondente para aprová-las.
                      </p>
                    </div>
                  </div>
                )}

                {userCursos.length === 0 ? (
                  <div className="dash-empty-state">
                    <p>Você ainda não criou nenhum curso.</p>
                    <Link to="/cursos" className="btn-dash-primary">Criar Novo Curso</Link>
                  </div>
                ) : (
                  <div className="dash-courses-list">
                    {userCursos.map((c) => (
                      <div key={c.id} className="dash-course-item">
                        <div className="dash-course-meta">
                          <span className="dash-course-title">{c.titulo}</span>
                          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.3rem' }}>
                            <span className={`badge ${c.status === 'ATIVO' ? 'badge-success' : 'badge-warning'}`}>
                              {c.status === 'ATIVO' ? '✅ Ativo' : '⏳ Pendente'}
                            </span>
                            {c.pendingMatriculasCount > 0 && (
                              <span className="badge badge-danger">
                                🔔 {c.pendingMatriculasCount} matrícula(s) pendente(s)
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="dash-course-actions">
                          <Link to={`/cursos/${c.id}`} className="btn-dash-sm">
                            {c.pendingMatriculasCount > 0 ? 'Ver Pendências' : 'Gerenciar Conteúdo'}
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {user.tipo === 'ADMIN' && (
              <div className="dashboard-role-card">
                <div className="dash-card-header">
                  <h2>🛡️ Painel Administrativo de Moderação</h2>
                </div>
                <div className="dash-admin-actions">
                  <div className="dash-admin-alert-box">
                    <span className="dash-admin-alert-icon">⚠️</span>
                    <div>
                      <h3>Moderação de Cursos</h3>
                      <p>Existem <strong>{pendingCursosCount}</strong> curso(s) aguardando aprovação no sistema.</p>
                    </div>
                  </div>
                  <Link to="/cursos" className="btn-dash-primary">Ir para a Fila de Moderação</Link>
                </div>

                {}
                <div className="dash-charts-grid">
                  <div className="dash-chart-card">
                    <h3 className="dash-chart-title">🍧 Distribuição de Usuários</h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie data={chartData.userTipos} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({name, value}) => `${name}: ${value}`}>
                          {chartData.userTipos.map((entry, index) => (
                            <Cell key={index} fill={['#06b6d4','#2563eb','#8b5cf6'][index % 3]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-light)', borderRadius: '8px', color: 'var(--text-primary)' }} />
                        <Legend wrapperStyle={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="dash-chart-card">
                    <h3 className="dash-chart-title">📊 Status dos Cursos</h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={chartData.cursoStatus} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                        <XAxis dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                        <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-light)', borderRadius: '8px', color: 'var(--text-primary)' }} />
                        <Bar dataKey="value" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      ) : (
        <section className="hero">
          <div className="hero-bg-orb hero-orb-1" />
          <div className="hero-bg-orb hero-orb-2" />
          <div className="hero-content">
            <div className="hero-badge">
              <span>🌍</span>
              ONU — Objetivos de Desenvolvimento Sustentável
            </div>
            <h1 className="hero-title">
              Educação de Qualidade<br />
              <span className="hero-title-accent">para Todos os Adultos</span>
            </h1>
            <p className="hero-desc">
              O <strong>EduConnect</strong> conecta educadores e aprendizes adultos, democratizando o acesso
              à qualificação profissional e ao desenvolvimento pessoal alinhado à <strong>ODS 4</strong> da ONU.
            </p>
            <div className="hero-actions">
              <Link to="/cursos" className="btn-hero-primary">
                🔍 Explorar Cursos
              </Link>
              <Link to="/usuarios" className="btn-hero-secondary">
                👤 Cadastrar Usuário
              </Link>
            </div>

            <div className="hero-stats">
              {stats.map((s) => (
                <div key={s.label} className="hero-stat">
                  <span className="hero-stat-icon">{s.icon}</span>
                  <div>
                    <p className="hero-stat-label">{s.label}</p>
                    <p className="hero-stat-desc">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Funcionalidades da Plataforma</h2>
            <p className="section-subtitle">
              Gerencie toda a jornada educacional — do cadastro à conclusão do curso
            </p>
          </div>
          <div className="features-grid">
            {features.map((f) => (
              <div key={f.title} className="feature-card">
                <div className="feature-icon">{f.icon}</div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
                <Link to={f.link} className="feature-link">
                  {f.label} →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {}
      <section className="ods-section">
        <div className="container">
          <div className="ods-inner">
            <div className="ods-left">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/5/59/SDG_Icons-01-10_TW-04.jpg"
                alt="ODS 4 - Educação de Qualidade"
                className="ods-logo"
              />
            </div>
            <div className="ods-right">
              <p className="ods-eyebrow">ODS 4 — Educação de Qualidade</p>
              <h2 className="ods-title">
                Garantir educação inclusiva, equitativa e de qualidade
              </h2>
              <p className="ods-desc">
                Promover oportunidades de aprendizagem ao longo da vida para todos.
                O EduConnect atua diretamente nas seguintes metas da ODS 4:
              </p>
              <div className="ods-targets">
                {ods.map((o) => (
                  <div key={o.num} className="ods-target">
                    <span className="ods-target-num">Meta {o.num}</span>
                    <p className="ods-target-text">{o.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {}
      <section className="cta-section">
        <div className="container">
          <div className="cta-box">
            <h2 className="cta-title">Pronto para começar?</h2>
            <p className="cta-desc">
              Faça parte da mudança. Cadastre-se como educador ou aprendiz e conecte-se ao futuro da educação.
            </p>
            <div className="cta-actions">
              <Link to="/usuarios" className="btn-hero-primary">Cadastrar agora</Link>
              <Link to="/cursos" className="btn-hero-secondary">Ver cursos disponíveis</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
