import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getCursoById } from '../api/cursosApi';
import { getMatriculas, createMatricula, updateMatricula } from '../api/matriculasApi';
import { getConteudosByCurso, createConteudo, updateConteudo, deleteConteudo } from '../api/conteudosApi';
import { getProgresso, updateProgresso } from '../api/progressoApi';
import { getAvaliacoes, createAvaliacao } from '../api/avaliacoesApi';
import { getProvaByCurso, createProva, getQuestoesByProva, createQuestao, updateQuestao, deleteQuestao, getResultado, submeterRespostas } from '../api/provasApi';
import Modal from '../components/Modal';
import Button from '../components/Button';
import { gerarCertificadoPDF } from '../utils/certificadoUtils';
import { verificarNovasConquistas } from '../components/ConquistaToast';
import './CursoDetalhe.css';


const nivelLabels = {
  INICIANTE:     { label: '🟢 Iniciante',     cls: 'badge-teal' },
  INTERMEDIARIO: { label: '🟡 Intermediário', cls: 'badge-warning' },
  AVANCADO:      { label: '🔴 Avançado',      cls: 'badge-danger' },
};

const statusLabels = {
  ATIVO:   { label: '✅ Ativo',   cls: 'badge-success' },
  INATIVO: { label: '⛔ Inativo', cls: 'badge-muted' },
};

const matriculaStatus = {
  PENDENTE:  { label: '⏳ Pendente',   cls: 'badge-warning' },
  ATIVA:     { label: '✅ Matriculado', cls: 'badge-success' },
  CONCLUIDA: { label: '🏆 Concluído',  cls: 'badge-blue' },
  CANCELADA: { label: '⛔ Cancelado',  cls: 'badge-danger' },
};

const getLoggedUser = () => {
  const u = localStorage.getItem('user');
  if (!u) return null;
  try { return JSON.parse(u); } catch { return null; }
};

const getYouTubeEmbedUrl = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  if (match && match[2].length === 11) {
    return `https://www.youtube.com/embed/${match[2]}`;
  }
  return null;
};

const emptyConteudoForm = { titulo: '', descricao: '', videoUrl: '', materialUrl: '', ordem: 0 };

export default function CursoDetalhe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [curso, setCurso] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [matricula, setMatricula] = useState(null);
  const [enrolling, setEnrolling] = useState(false);
  const [progresso, setProgresso] = useState([]);
  const [cursoMatriculas, setCursoMatriculas] = useState([]);
  
  
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [ratingForm, setRatingForm] = useState({ nota: 5, comentario: '' });
  const [submittingRating, setSubmittingRating] = useState(false);
  const [certificateOpen, setCertificateOpen] = useState(false);

  
  const [conteudos, setConteudos] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [conteudoForm, setConteudoForm] = useState(emptyConteudoForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  
  const [prova, setProva] = useState(null);
  const [questoes, setQuestoes] = useState([]);
  const [shuffledQuestoes, setShuffledQuestoes] = useState([]);
  const [quizResultado, setQuizResultado] = useState(null);
  const [quizAprovado, setQuizAprovado] = useState(false);
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [quizRespostas, setQuizRespostas] = useState({});
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [questaoModalOpen, setQuestaoModalOpen] = useState(false);
  const [editQuestao, setEditQuestao] = useState(null);
  const [questaoForm, setQuestaoForm] = useState({ enunciado: '', opcaoA: '', opcaoB: '', opcaoC: '', opcaoD: '', respostaCorreta: 'A' });
  const [provaForm, setProvaForm] = useState({ titulo: '' });
  const [submittingQuestao, setSubmittingQuestao] = useState(false);

  const [alunosProgresso, setAlunosProgresso] = useState({});

  const loggedUser = getLoggedUser();
  const isAprendiz = loggedUser?.tipo === 'APRENDIZ';
  const isAdmin = loggedUser?.tipo === 'ADMIN';

  useEffect(() => {
    loadAll();
  }, [id]);

  const loadAll = async () => {
    try {
      setLoading(true);
      const res = await getCursoById(id);
      setCurso(res.data);

      let loadedConteudos = [];
      
      try {
        const cRes = await getConteudosByCurso(id);
        loadedConteudos = cRes.data || [];
        setConteudos(loadedConteudos);
      } catch { setConteudos([]); }

      
      try {
        const aRes = await getAvaliacoes(res.data.id);
        setAvaliacoes(aRes.data || []);
      } catch { setAvaliacoes([]); }

      let loadedProva = null;
      
      try {
        const pRes = await getProvaByCurso(res.data.id);
        loadedProva = pRes.data;
        setProva(loadedProva);
        const qRes = await getQuestoesByProva(pRes.data.id);
        setQuestoes(qRes.data || []);

        
        if (loggedUser?.tipo === 'APRENDIZ') {
          try {
            const rRes = await getResultado(pRes.data.id, loggedUser.id);
            setQuizResultado(rRes.data);
            setQuizAprovado(rRes.data?.aprovado || false);
          } catch { setQuizResultado(null); setQuizAprovado(false); }
        }
      } catch { setProva(null); setQuestoes([]); }

      let loadedMatriculas = [];
      
      if (loggedUser?.tipo === 'ADMIN' || loggedUser?.tipo === 'EDUCADOR') {
        try {
          const mRes = await getMatriculas();
          loadedMatriculas = mRes.data.filter((m) => m.cursoId === res.data.id);
          setCursoMatriculas(loadedMatriculas);
          fetchAlunosProgresso(loadedMatriculas, loadedConteudos, loadedProva);
        } catch { setCursoMatriculas([]); }
      }

      
      if (loggedUser?.tipo === 'APRENDIZ') {
        const mRes = await getMatriculas();
        const found = mRes.data.find(
          (m) => m.cursoId === res.data.id && m.aprendizId === loggedUser.id
        );
        setMatricula(found || null);

        if (found && found.status === 'ATIVA') {
          const progRes = await getProgresso(loggedUser.id);
          setProgresso(progRes.data || []);
        }
      }
    } catch {
      setError('Curso não encontrado ou erro ao carregar.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAlunosProgresso = async (matriculasList, conteudosList, provaObj) => {
    const progMap = {};
    const contentIds = (conteudosList || []).map(c => c.id);
    
    await Promise.all(
      matriculasList.map(async (m) => {
        try {
          const progRes = await getProgresso(m.aprendizId);
          const completedAllIds = progRes.data || [];
          const completedCourseIds = completedAllIds.filter(cid => contentIds.includes(cid));
          
          let quizNota = null;
          let quizAprovado = false;
          
          if (provaObj) {
            try {
              const resRes = await getResultado(provaObj.id, m.aprendizId);
              if (resRes.data) {
                quizNota = resRes.data.acertos;
                quizAprovado = resRes.data.aprovado;
              }
            } catch (err) {
              
            }
          }
          
          progMap[m.aprendizId] = {
            completedCount: completedCourseIds.length,
            quizNota,
            quizAprovado,
          };
        } catch (e) {
          console.error("Erro ao obter progresso do aluno:", m.aprendizId, e);
        }
      })
    );
    setAlunosProgresso(progMap);
  };

  const handleToggleProgress = async (conteudoId, isChecked) => {
    try {
      await updateProgresso(loggedUser.id, conteudoId, isChecked);
      setProgresso((prev) =>
        isChecked ? [...prev, conteudoId] : prev.filter((cid) => cid !== conteudoId)
      );
      if (isChecked) {
        verificarNovasConquistas(loggedUser.id);
      }
    } catch {
      alert('Erro ao atualizar progresso.');
    }
  };


  const handleRatingSubmit = async (e) => {
    e.preventDefault();
    if (!loggedUser?.id) return;
    setSubmittingRating(true);
    try {
      await createAvaliacao({
        cursoId: Number(id),
        aprendizId: loggedUser.id,
        aprendizNome: loggedUser.nome,
        nota: ratingForm.nota,
        comentario: ratingForm.comentario,
      });
      setRatingForm({ nota: 5, comentario: '' });
      alert('Avaliação enviada com sucesso! ⭐');
      const aRes = await getAvaliacoes(id);
      setAvaliacoes(aRes.data || []);
    } catch (err) {
      alert('Erro ao enviar avaliação.');
    } finally {
      setSubmittingRating(false);
    }
  };

  const handleApproveMatricula = async (mId, currentMatricula) => {
    try {
      await updateMatricula(mId, { ...currentMatricula, status: 'ATIVA' });
      alert('Matrícula aprovada com sucesso! ✅');
      const mRes = await getMatriculas();
      const filtered = mRes.data.filter((m) => m.cursoId === curso.id);
      setCursoMatriculas(filtered);
      fetchAlunosProgresso(filtered, conteudos, prova);
    } catch {
      alert('Erro ao aprovar matrícula.');
    }
  };

  const canManageContent = curso && (isAdmin || (loggedUser?.tipo === 'EDUCADOR' && curso.educadorId === loggedUser?.id));

  const handleStartQuiz = () => {
    setQuizRespostas({});
    const shuffledQ = [...questoes].sort(() => Math.random() - 0.5);
    const prepared = shuffledQ.map((q) => {
      const options = [
        { letter: 'A', text: q.opcaoA },
        { letter: 'B', text: q.opcaoB },
        { letter: 'C', text: q.opcaoC },
        { letter: 'D', text: q.opcaoD },
      ].sort(() => Math.random() - 0.5);
      return { ...q, shuffledOptions: options };
    });
    setShuffledQuestoes(prepared);
    setQuizModalOpen(true);
  };

  const handleEnroll = async () => {
    if (!loggedUser?.id) { navigate('/login'); return; }
    try {
      setEnrolling(true);
      const res = await createMatricula({ aprendizId: loggedUser.id, cursoId: curso.id, status: 'PENDENTE' });
      setMatricula(res.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao realizar matrícula.');
    } finally {
      setEnrolling(false);
    }
  };

  
  const openCreateConteudo = () => {
    setEditTarget(null);
    setConteudoForm({ ...emptyConteudoForm, ordem: conteudos.length + 1 });
    setModalOpen(true);
  };

  const openEditConteudo = (c) => {
    setEditTarget(c);
    setConteudoForm({ titulo: c.titulo, descricao: c.descricao || '', videoUrl: c.videoUrl || '', materialUrl: c.materialUrl || '', ordem: c.ordem || 0 });
    setModalOpen(true);
  };

  const handleConteudoSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editTarget) {
        await updateConteudo(editTarget.id, { ...conteudoForm, cursoId: Number(id) });
      } else {
        await createConteudo({ ...conteudoForm, cursoId: Number(id) });
      }
      setModalOpen(false);
      const cRes = await getConteudosByCurso(id);
      setConteudos(cRes.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao salvar conteúdo.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConteudo = async (cId) => {
    try {
      await deleteConteudo(cId);
      setDeleteConfirm(null);
      const cRes = await getConteudosByCurso(id);
      setConteudos(cRes.data);
    } catch {
      alert('Erro ao remover conteúdo.');
    }
  };

  if (loading) {
    return (
      <div className="cd-loading">
        <div className="spinner" />
        <p>Carregando curso...</p>
      </div>
    );
  }

  if (error || !curso) {
    return (
      <div className="cd-error">
        <span>😕</span>
        <p>{error || 'Curso não encontrado.'}</p>
        <button onClick={() => navigate('/cursos')}>← Voltar para Cursos</button>
      </div>
    );
  }

  const totalContents = conteudos.length;
  const completedInCourse = conteudos.filter((c) => progresso.includes(c.id)).length;
  const progressPercent = totalContents > 0 ? Math.round((completedInCourse / totalContents) * 100) : 0;

  const avgRating = avaliacoes.length > 0
    ? (avaliacoes.reduce((acc, curr) => acc + curr.nota, 0) / avaliacoes.length).toFixed(1)
    : null;

  const canRate = matricula && (matricula.status === 'ATIVA' || matricula.status === 'CONCLUIDA');

  const hasAccessToContent = isAdmin ||
    (loggedUser?.tipo === 'EDUCADOR' && curso.educadorId === loggedUser?.id) ||
    (matricula && matricula.status === 'ATIVA');

  const nivel  = nivelLabels[curso.nivel]  || { label: curso.nivel  || '—', cls: 'badge-muted' };
  const status = statusLabels[curso.status] || { label: curso.status || '—', cls: 'badge-muted' };

  return (
    <div className="cd-page">
      <div className="cd-container">

        {}
        <Link to="/cursos" className="cd-back">← Voltar para Cursos</Link>

        {}
        <div className="cd-hero">
          <div className="cd-hero-meta">
            {curso.categoria && <span className="cd-category">{curso.categoria}</span>}
            <span className={`badge ${nivel.cls}`}>{nivel.label}</span>
            <span className={`badge ${status.cls}`}>{status.label}</span>
            {avgRating && <span className="badge badge-yellow">⭐ {avgRating} ({avaliacoes.length})</span>}
          </div>
          <h1 className="cd-title">{curso.titulo}</h1>
          {curso.descricao && <p className="cd-desc">{curso.descricao}</p>}

          {}
          {isAprendiz && (
            <div className="cd-cta">
              {matricula ? (
                <span className={`badge ${matriculaStatus[matricula.status]?.cls || 'badge-muted'} cd-enroll-badge`}>
                  {matriculaStatus[matricula.status]?.label || 'Matriculado'}
                </span>
              ) : curso.status === 'ATIVO' ? (
                <button className="cd-enroll-btn" onClick={handleEnroll} disabled={enrolling}>
                  {enrolling ? 'Processando...' : '✍️ Matricular-se neste curso'}
                </button>
              ) : (
                <span className="cd-unavailable">⛔ Curso indisponível para matrícula</span>
              )}
            </div>
          )}

          {!loggedUser && curso.status === 'ATIVO' && (
            <div className="cd-cta">
              <Link to="/login" className="cd-enroll-btn">🔑 Entrar para se matricular</Link>
            </div>
          )}
        </div>

        {}
        <div className="cd-info-grid">
          <div className="cd-info-card">
            <span className="cd-info-icon">👨‍🏫</span>
            <div>
              <p className="cd-info-label">Educador Responsável</p>
              <p className="cd-info-value">{curso.educadorNome || '—'}</p>
            </div>
          </div>

          <div className="cd-info-card">
            <span className="cd-info-icon">⏱️</span>
            <div>
              <p className="cd-info-label">Carga Horária</p>
              <p className="cd-info-value">{curso.cargaHoraria ? `${curso.cargaHoraria} horas` : '—'}</p>
            </div>
          </div>

          <div className="cd-info-card">
            <span className="cd-info-icon">📊</span>
            <div>
              <p className="cd-info-label">Nível</p>
              <p className="cd-info-value">{nivel.label}</p>
            </div>
          </div>

          <div className="cd-info-card">
            <span className="cd-info-icon">🏷️</span>
            <div>
              <p className="cd-info-label">Categoria</p>
              <p className="cd-info-value">{curso.categoria || '—'}</p>
            </div>
          </div>
        </div>

        {}
        {matricula && matricula.status === 'ATIVA' && (
          <div className="cd-progress-card">
            <div className="cd-progress-info">
              <span className="cd-progress-title">📈 Seu Progresso: <strong>{progressPercent}%</strong></span>
              <span className="cd-progress-stats">{completedInCourse} de {totalContents} aulas concluídas</span>
            </div>
            <div className="cd-progress-bar-wrapper">
              <div className="cd-progress-bar" style={{ width: `${progressPercent}%` }} />
            </div>
            {progressPercent === 100 && quizAprovado && (
              <button className="cd-certificate-btn" onClick={async () => {
                if (matricula && matricula.status === 'ATIVA') {
                  try {
                    const res = await updateMatricula(matricula.id, { ...matricula, status: 'CONCLUIDA' });
                    setMatricula(res.data);
                    const updated = { ...JSON.parse(localStorage.getItem('user') || '{}'), xp: (JSON.parse(localStorage.getItem('user') || '{}').xp || 0) };
                    localStorage.setItem('user', JSON.stringify(updated));
                    verificarNovasConquistas(loggedUser.id);
                  } catch { }
                }
                setCertificateOpen(true);
              }}>
                🎓 Emitir Certificado de Conclusão
              </button>
            )}
            {progressPercent === 100 && !quizAprovado && (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.75rem' }}>
                📝 Complete a avaliação do curso para desbloquear o certificado.
              </p>
            )}
          </div>
        )}

        {}
        <section className="cd-content-section">
          <div className="cd-content-header">
            <h2 className="cd-content-title">📄 Conteúdo do Curso</h2>
            {canManageContent && (
              <Button variant="primary" onClick={openCreateConteudo}>+ Novo Conteúdo</Button>
            )}
          </div>

          {!hasAccessToContent ? (
            <div className="cd-content-locked">
              <span className="cd-lock-icon">🔒</span>
              <h3>Conteúdo Restrito</h3>
              <p>
                {!loggedUser 
                  ? 'Faça login e matricule-se neste curso para acessar todas as aulas, vídeos e materiais de estudo.'
                  : matricula?.status === 'PENDENTE'
                  ? 'Sua matrícula está pendente. Aguarde a aprovação do educador para acessar o conteúdo completo.'
                  : 'Você precisa estar matriculado neste curso para liberar o acesso ao conteúdo das aulas.'}
              </p>
              {!matricula && loggedUser?.tipo === 'APRENDIZ' && (
                <Button variant="primary" onClick={handleEnroll} disabled={enrolling}>
                  {enrolling ? 'Processando...' : 'Matricular-se no Curso'}
                </Button>
              )}
              {!loggedUser && (
                <Button variant="primary" onClick={() => navigate('/login')}>
                  Ir para Login
                </Button>
              )}
            </div>
          ) : conteudos.length === 0 ? (
            <div className="cd-content-empty">
              <span>📭</span>
              <p>Nenhum conteúdo adicionado ainda.</p>
              {canManageContent && (
                <Button variant="primary" onClick={openCreateConteudo}>Adicionar primeiro conteúdo</Button>
              )}
            </div>
          ) : (
            <div className="cd-content-list">
              {conteudos.map((c, idx) => (
                <div key={c.id} className="cd-content-item">
                  {matricula && matricula.status === 'ATIVA' ? (
                    <div className="cd-content-checkbox" title="Marcar como concluído">
                      <input
                        type="checkbox"
                        checked={progresso.includes(c.id)}
                        onChange={(e) => handleToggleProgress(c.id, e.target.checked)}
                        id={`check-${c.id}`}
                      />
                      <label htmlFor={`check-${c.id}`} className="cd-content-check-label"></label>
                    </div>
                  ) : (
                    <div className="cd-content-number">{idx + 1}</div>
                  )}
                  <div className="cd-content-body">
                    <h3 className="cd-content-item-title">{c.titulo}</h3>
                    {c.descricao && <p className="cd-content-item-desc">{c.descricao}</p>}
                    {c.videoUrl && (() => {
                      const embedUrl = getYouTubeEmbedUrl(c.videoUrl);
                      if (embedUrl) {
                        return (
                          <div className="cd-video-wrapper">
                            <iframe
                              src={embedUrl}
                              title={c.titulo}
                              frameBorder="0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            ></iframe>
                          </div>
                        );
                      }
                      return (
                        <p className="cd-video-link-fallback">
                          🔗 Recurso: <a href={c.videoUrl} target="_blank" rel="noopener noreferrer">{c.videoUrl}</a>
                        </p>
                      );
                    })()}
                    {c.materialUrl && (
                      <div className="cd-material-attachment">
                        <span className="cd-material-icon">📎</span>
                        <span className="cd-material-label">Material de Apoio:</span>
                        <a href={c.materialUrl} target="_blank" rel="noopener noreferrer" className="cd-material-link">
                          Acessar Material Complementar
                        </a>
                      </div>
                    )}
                  </div>
                  {canManageContent && (
                    <div className="cd-content-actions">
                      <Button variant="secondary" size="sm" onClick={() => openEditConteudo(c)}>✏️</Button>
                      <Button variant="danger" size="sm" onClick={() => setDeleteConfirm(c)}>🗑️</Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {}
        {canManageContent && (
          <section className="cd-students-section">
            <div className="cd-students-header">
              <h2 className="cd-students-title">👥 Alunos Matriculados ({cursoMatriculas.length})</h2>
              {cursoMatriculas.length > 0 && (
                <Button variant="secondary" size="sm" onClick={() => {
                  const rows = [['Aluno', 'Status', 'Aulas Concluídas', 'Total Aulas', 'Progresso (%)', 'Nota Prova', 'Prova Aprovada', 'Data Inscrição']];
                  cursoMatriculas.forEach(m => {
                    const p = alunosProgresso[m.aprendizId];
                    const pct = conteudos.length > 0 ? Math.round(((p?.completedCount || 0) / conteudos.length) * 100) : 0;
                    rows.push([
                      m.aprendizNome,
                      m.status,
                      p?.completedCount ?? 0,
                      conteudos.length,
                      pct,
                      p?.quizNota ?? 'N/A',
                      p?.quizAprovado ? 'Sim' : 'Não',
                      m.dataInscricao ? new Date(m.dataInscricao + 'T00:00:00').toLocaleDateString('pt-BR') : '—',
                    ]);
                  });
                  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
                  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = `Relatorio_${curso.titulo.replace(/\s+/g, '_')}.csv`;
                  link.click();
                  URL.revokeObjectURL(url);
                }}>📊 Exportar CSV</Button>
              )}
            </div>
            {cursoMatriculas.length === 0 ? (
              <p className="cd-students-empty">Nenhum aluno matriculado neste curso ainda.</p>
            ) : (
              <div className="cd-students-list">
                {cursoMatriculas.map((m) => (
                  <div key={m.id} className="cd-student-item">
                    <div className="cd-student-info">
                      <span className="cd-student-avatar">👤</span>
                      <div>
                        <p className="cd-student-name">{m.aprendizNome}</p>
                        <p className="cd-student-date">
                          Inscrição: {m.dataInscricao ? new Date(m.dataInscricao + 'T00:00:00').toLocaleDateString('pt-BR') : '—'}
                        </p>
                        {m.status === 'ATIVA' && (
                          <div className="cd-student-progress-container">
                            <div className="cd-student-progress-bar-wrapper">
                              <div 
                                className="cd-student-progress-bar" 
                                style={{ 
                                  width: `${conteudos.length > 0 ? Math.min(100, Math.round(((alunosProgresso[m.aprendizId]?.completedCount || 0) / conteudos.length) * 100)) : 0}%` 
                                }} 
                              />
                            </div>
                            <span className="cd-student-progress-text">
                              Aulas concluidas: {alunosProgresso[m.aprendizId]?.completedCount || 0}/{conteudos.length} ({conteudos.length > 0 ? Math.min(100, Math.round(((alunosProgresso[m.aprendizId]?.completedCount || 0) / conteudos.length) * 100)) : 0}%)
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="cd-student-actions">
                      {m.status === 'ATIVA' && (
                        <>
                          {alunosProgresso[m.aprendizId]?.quizNota !== undefined && alunosProgresso[m.aprendizId]?.quizNota !== null ? (
                            <span className={`badge ${alunosProgresso[m.aprendizId]?.quizAprovado ? 'badge-success' : 'badge-danger'}`}>
                              📝 Prova: {alunosProgresso[m.aprendizId]?.quizNota}/10
                            </span>
                          ) : (
                            <span className="badge badge-warning">📝 Prova: Pendente</span>
                          )}
                        </>
                      )}
                      <span className={`badge ${m.status === 'ATIVA' ? 'badge-success' : 'badge-warning'}`}>
                        {m.status === 'ATIVA' ? 'Ativa' : 'Pendente de Aprovação'}
                      </span>
                      {m.status === 'PENDENTE' && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleApproveMatricula(m.id, m)}
                        >
                          Aprovar
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {}
        {hasAccessToContent && (
          <section className="cd-quiz-section">
            <h2 className="cd-quiz-title">📝 Avaliação do Curso</h2>

            {}
            {canManageContent && (
              <div className="cd-quiz-builder">
                {!prova ? (
                  <div className="cd-quiz-create">
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>Este curso ainda não possui uma avaliação. Crie uma com 10 questões de múltipla escolha.</p>
                    <div className="form-group">
                      <label>Título da Avaliação *</label>
                      <input
                        value={provaForm.titulo}
                        onChange={(e) => setProvaForm({ titulo: e.target.value })}
                        placeholder="Ex: Avaliação Final do Curso"
                        required
                      />
                    </div>
                    <Button variant="primary" onClick={async () => {
                      if (!provaForm.titulo.trim()) return alert('Informe o título da avaliação.');
                      try {
                        const res = await createProva({ cursoId: curso.id, titulo: provaForm.titulo });
                        setProva(res.data);
                        setProvaForm({ titulo: '' });
                      } catch (err) { alert(err.response?.data?.message || 'Erro ao criar prova.'); }
                    }}>Criar Avaliação</Button>
                  </div>
                ) : (
                  <>
                    <div className="cd-quiz-info-bar">
                      <span><strong>📋 {prova.titulo}</strong></span>
                      <span className="badge badge-muted">{questoes.length}/10 questões</span>
                    </div>

                    {questoes.length < 10 && (
                      <Button variant="primary" size="sm" onClick={() => { setEditQuestao(null); setQuestaoForm({ enunciado: '', opcaoA: '', opcaoB: '', opcaoC: '', opcaoD: '', respostaCorreta: 'A' }); setQuestaoModalOpen(true); }}>+ Adicionar Questão</Button>
                    )}
                    {questoes.length === 10 && (
                      <p className="badge badge-success" style={{ marginTop: '0.5rem' }}>✅ Avaliação completa — 10 questões cadastradas</p>
                    )}

                    <div className="cd-quiz-questions-list">
                      {questoes.map((q, idx) => (
                        <div key={q.id} className="cd-quiz-question-card">
                          <div className="cd-quiz-q-header">
                            <strong>Questão {idx + 1}</strong>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <Button variant="secondary" size="sm" onClick={() => { setEditQuestao(q); setQuestaoForm({ enunciado: q.enunciado, opcaoA: q.opcaoA, opcaoB: q.opcaoB, opcaoC: q.opcaoC, opcaoD: q.opcaoD, respostaCorreta: q.respostaCorreta }); setQuestaoModalOpen(true); }}>✏️</Button>
                              <Button variant="danger" size="sm" onClick={async () => { if (confirm('Remover esta questão?')) { await deleteQuestao(q.id); const qRes = await getQuestoesByProva(prova.id); setQuestoes(qRes.data || []); } }}>🗑️</Button>
                            </div>
                          </div>
                          <p className="cd-quiz-q-text">{q.enunciado}</p>
                          <div className="cd-quiz-q-options">
                            <span className={q.respostaCorreta === 'A' ? 'correct' : ''}>A) {q.opcaoA}</span>
                            <span className={q.respostaCorreta === 'B' ? 'correct' : ''}>B) {q.opcaoB}</span>
                            <span className={q.respostaCorreta === 'C' ? 'correct' : ''}>C) {q.opcaoC}</span>
                            <span className={q.respostaCorreta === 'D' ? 'correct' : ''}>D) {q.opcaoD}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {}
            {matricula && matricula.status === 'ATIVA' && !canManageContent && (
              <div className="cd-quiz-student-view">
                {!prova || questoes.length < 10 ? (
                  <div className="cd-quiz-not-ready">
                    <span>⏳</span>
                    <p>A avaliação deste curso ainda não está disponível. Aguarde o educador finalizá-la.</p>
                  </div>
                ) : progressPercent < 100 ? (
                  <div className="cd-quiz-not-ready">
                    <span>📚</span>
                    <p>Conclua <strong>100%</strong> das aulas para desbloquear a avaliação. Seu progresso atual: <strong>{progressPercent}%</strong>.</p>
                  </div>
                ) : quizResultado ? (
                  <div className={`cd-quiz-result ${quizResultado.aprovado ? 'approved' : 'failed'}`}>
                    <span className="cd-quiz-result-icon">{quizResultado.aprovado ? '✅' : '❌'}</span>
                    <h3>{quizResultado.aprovado ? 'Aprovado!' : 'Reprovado'}</h3>
                    <p>Você acertou <strong>{quizResultado.acertos}</strong> de <strong>10</strong> questões.</p>
                    <p className="cd-quiz-result-detail">
                      {quizResultado.aprovado
                        ? 'Parabéns! Você atingiu a nota mínima. O certificado está desbloqueado! 🎓'
                        : 'É necessário acertar pelo menos 6 questões. Tente novamente!'}
                    </p>
                    {!quizResultado.aprovado && (
                      <Button variant="primary" onClick={handleStartQuiz}>🔄 Tentar Novamente</Button>
                    )}
                  </div>
                ) : (
                  <div className="cd-quiz-start">
                    <span>📝</span>
                    <h3>{prova.titulo}</h3>
                    <p>A avaliação possui <strong>10 questões</strong> de múltipla escolha. Você precisa acertar pelo menos <strong>6</strong> para ser aprovado e desbloquear o certificado.</p>
                    <Button variant="primary" onClick={handleStartQuiz}>Iniciar Avaliação</Button>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {}
        <section className="cd-reviews-section">
          <h2 className="cd-reviews-title">⭐ Avaliações dos Alunos</h2>

          {}
          {canRate && (
            <form onSubmit={handleRatingSubmit} className="cd-review-form">
              <h3>Deixe sua Avaliação</h3>
              <div className="cd-rating-stars-input">
                <label>Nota: </label>
                <select
                  value={ratingForm.nota}
                  onChange={(e) => setRatingForm({ ...ratingForm, nota: Number(e.target.value) })}
                >
                  <option value="5">⭐⭐⭐⭐⭐ (5/5)</option>
                  <option value="4">⭐⭐⭐⭐ (4/5)</option>
                  <option value="3">⭐⭐⭐ (3/5)</option>
                  <option value="2">⭐⭐ (2/5)</option>
                  <option value="1">⭐ (1/5)</option>
                </select>
              </div>
              <div className="form-group" style={{ marginTop: '0.8rem' }}>
                <label>Comentário / Feedback</label>
                <textarea
                  value={ratingForm.comentario}
                  onChange={(e) => setRatingForm({ ...ratingForm, comentario: e.target.value })}
                  placeholder="Escreva sua opinião sobre o curso..."
                  rows={3}
                  required
                />
              </div>
              <Button variant="primary" type="submit" disabled={submittingRating}>
                {submittingRating ? 'Enviando...' : 'Enviar Avaliação'}
              </Button>
            </form>
          )}

          {}
          {avaliacoes.length === 0 ? (
            <p className="cd-reviews-empty">Nenhuma avaliação deixada para este curso ainda.</p>
          ) : (
            <div className="cd-reviews-list">
              {avaliacoes.map((av) => (
                <div key={av.id} className="cd-review-item">
                  <div className="cd-review-header">
                    <span className="cd-review-author">👤 {av.aprendizNome}</span>
                    <span className="cd-review-stars">{'⭐'.repeat(av.nota)}</span>
                  </div>
                  {av.comentario && <p className="cd-review-comment">{av.comentario}</p>}
                  <span className="cd-review-date">{new Date(av.createdAt).toLocaleDateString('pt-BR')}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {}
        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? '✏️ Editar Conteúdo' : '+ Novo Conteúdo'}>
          <form onSubmit={handleConteudoSubmit} className="crud-form">
            <div className="form-group">
              <label>Título do Conteúdo *</label>
              <input
                value={conteudoForm.titulo}
                onChange={(e) => setConteudoForm({ ...conteudoForm, titulo: e.target.value })}
                required
                placeholder="Ex: Introdução ao tema"
              />
            </div>
            <div className="form-group">
              <label>Descrição / Corpo do conteúdo</label>
              <textarea
                value={conteudoForm.descricao}
                onChange={(e) => setConteudoForm({ ...conteudoForm, descricao: e.target.value })}
                placeholder="Escreva o conteúdo da aula, explicações, links..."
                rows={6}
              />
            </div>
            <div className="form-group">
              <label>Link do Vídeo / Recurso (YouTube ou externo)</label>
              <input
                value={conteudoForm.videoUrl}
                onChange={(e) => setConteudoForm({ ...conteudoForm, videoUrl: e.target.value })}
                placeholder="Ex: https://www.youtube.com/watch?v=..."
              />
            </div>
            <div className="form-group">
              <label>Link de Material de Apoio (PDF, Slides, Apostila, etc.)</label>
              <input
                value={conteudoForm.materialUrl}
                onChange={(e) => setConteudoForm({ ...conteudoForm, materialUrl: e.target.value })}
                placeholder="Ex: https://drive.google.com/file/... ou link externo"
              />
            </div>
            <div className="form-group">
              <label>Ordem</label>
              <input
                type="number"
                min="0"
                value={conteudoForm.ordem}
                onChange={(e) => setConteudoForm({ ...conteudoForm, ordem: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="form-actions">
              <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancelar</Button>
              <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? 'Salvando...' : editTarget ? 'Salvar Alterações' : 'Adicionar Conteúdo'}
              </Button>
            </div>
          </form>
        </Modal>

        {}
        <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="🗑️ Confirmar Remoção">
          <div className="delete-confirm">
            <p>Tem certeza que deseja remover o conteúdo <strong>{deleteConfirm?.titulo}</strong>?</p>
            <p className="delete-warning">⚠️ Esta ação não pode ser desfeita.</p>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setDeleteConfirm(null)}>Cancelar</Button>
              <Button variant="danger" onClick={() => handleDeleteConteudo(deleteConfirm.id)}>Confirmar Remoção</Button>
            </div>
          </div>
        </Modal>

        {}
        <Modal isOpen={certificateOpen} onClose={() => setCertificateOpen(false)} title="📜 Certificado de Conclusão">
          <div className="certificate-print-area">
            <div className="certificate-border">
              <div className="certificate-inner">
                <span className="certificate-emoji">🎓</span>
                <h1 className="certificate-title">Certificado de Conclusão</h1>
                <p className="certificate-subtitle">Plataforma EduConnect (ODS 4 — Educação de Qualidade)</p>
                
                <div className="certificate-body">
                  <p>Certificamos que o aprendiz</p>
                  <h2 className="certificate-student-name">{loggedUser?.nome}</h2>
                  <p>concluiu com êxito o curso livre de qualificação profissional</p>
                  <h3 className="certificate-course-title">{curso?.titulo}</h3>
                  <p>ministrado pelo educador responsável <strong>{curso?.educadorNome}</strong>,</p>
                  <p>com carga horária estimada de <strong>{curso?.cargaHoraria || '—'} horas</strong>.</p>
                </div>

                <div className="certificate-footer">
                  <div className="certificate-signature">
                    <div className="signature-line" />
                    <p>EduConnect Board</p>
                    <small>Validação Digital Simulada</small>
                  </div>
                  <div className="certificate-seal">
                    <span>🏆</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="form-actions" style={{ marginTop: '1.5rem', justifyContent: 'center' }}>
            <Button variant="secondary" onClick={() => setCertificateOpen(false)}>Fechar</Button>
            <Button variant="primary" onClick={() => gerarCertificadoPDF({
              nomeAluno: loggedUser?.nome,
              nomeCurso: curso?.titulo,
              nomeEducador: curso?.educadorNome,
              cargaHoraria: curso?.cargaHoraria,
              acertos: quizResultado?.acertos,
              certificadoHash: matricula?.certificadoHash,
            })}>⬇️ Baixar Certificado PDF (com QR)</Button>
          </div>
        </Modal>

        {}
        <Modal isOpen={questaoModalOpen} onClose={() => setQuestaoModalOpen(false)} title={editQuestao ? '✏️ Editar Questão' : '+ Nova Questão'}>
          <form onSubmit={async (e) => {
            e.preventDefault();
            setSubmittingQuestao(true);
            try {
              if (editQuestao) {
                await updateQuestao(editQuestao.id, questaoForm);
              } else {
                await createQuestao({ ...questaoForm, provaId: prova.id });
              }
              const qRes = await getQuestoesByProva(prova.id);
              setQuestoes(qRes.data || []);
              setQuestaoModalOpen(false);
            } catch (err) { alert(err.response?.data?.message || 'Erro ao salvar questão.'); }
            finally { setSubmittingQuestao(false); }
          }} className="crud-form">
            <div className="form-group">
              <label>Enunciado da Questão *</label>
              <textarea value={questaoForm.enunciado} onChange={(e) => setQuestaoForm({ ...questaoForm, enunciado: e.target.value })} required rows={3} placeholder="Digite o enunciado..."></textarea>
            </div>
            <div className="form-group"><label>Opção A *</label><input value={questaoForm.opcaoA} onChange={(e) => setQuestaoForm({ ...questaoForm, opcaoA: e.target.value })} required /></div>
            <div className="form-group"><label>Opção B *</label><input value={questaoForm.opcaoB} onChange={(e) => setQuestaoForm({ ...questaoForm, opcaoB: e.target.value })} required /></div>
            <div className="form-group"><label>Opção C *</label><input value={questaoForm.opcaoC} onChange={(e) => setQuestaoForm({ ...questaoForm, opcaoC: e.target.value })} required /></div>
            <div className="form-group"><label>Opção D *</label><input value={questaoForm.opcaoD} onChange={(e) => setQuestaoForm({ ...questaoForm, opcaoD: e.target.value })} required /></div>
            <div className="form-group">
              <label>Resposta Correta *</label>
              <select value={questaoForm.respostaCorreta} onChange={(e) => setQuestaoForm({ ...questaoForm, respostaCorreta: e.target.value })}>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
              </select>
            </div>
            <div className="form-actions">
              <Button variant="secondary" type="button" onClick={() => setQuestaoModalOpen(false)}>Cancelar</Button>
              <Button variant="primary" type="submit" disabled={submittingQuestao}>{submittingQuestao ? 'Salvando...' : editQuestao ? 'Salvar' : 'Adicionar'}</Button>
            </div>
          </form>
        </Modal>

        {}
        <Modal isOpen={quizModalOpen} onClose={() => setQuizModalOpen(false)} title={`📝 ${prova?.titulo || 'Avaliação'}`}>
          <form onSubmit={async (e) => {
            e.preventDefault();
            if (Object.keys(quizRespostas).length < questoes.length) return alert('Responda todas as questões antes de enviar.');
            setSubmittingQuiz(true);
            try {
              const res = await submeterRespostas({ provaId: prova.id, aprendizId: loggedUser.id, respostas: quizRespostas });
              setQuizResultado(res.data);
              setQuizAprovado(res.data.aprovado);
              setQuizModalOpen(false);
              verificarNovasConquistas(loggedUser.id);
            } catch { alert('Erro ao submeter avaliação.'); }
            finally { setSubmittingQuiz(false); }
          }} className="cd-quiz-form">
            {shuffledQuestoes.map((q, idx) => (
              <div key={q.id} className="cd-quiz-student-question">
                <p className="cd-quiz-sq-number">Questão {idx + 1} de {shuffledQuestoes.length}</p>
                <p className="cd-quiz-sq-text">{q.enunciado}</p>
                <div className="cd-quiz-sq-options">
                  {(q.shuffledOptions || []).map((opt) => (
                    <label key={opt.letter} className={`cd-quiz-option-label ${quizRespostas[q.id] === opt.letter ? 'selected' : ''}`}>
                      <input type="radio" name={`q-${q.id}`} value={opt.letter} checked={quizRespostas[q.id] === opt.letter} onChange={() => setQuizRespostas({ ...quizRespostas, [q.id]: opt.letter })} />
                      <span className="cd-quiz-option-letter">{opt.letter}</span>
                      <span>{opt.text}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
            <div className="form-actions" style={{ marginTop: '1.5rem' }}>
              <Button variant="secondary" type="button" onClick={() => setQuizModalOpen(false)}>Cancelar</Button>
              <Button variant="primary" type="submit" disabled={submittingQuiz}>{submittingQuiz ? 'Enviando...' : 'Enviar Respostas'}</Button>
            </div>
          </form>
        </Modal>

      </div>
    </div>
  );
}
