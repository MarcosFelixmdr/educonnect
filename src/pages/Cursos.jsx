import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Modal from '../components/Modal';
import Button from '../components/Button';
import Pagination from '../components/Pagination';
import { getCursos, getCursoById, createCurso, updateCurso, deleteCurso } from '../api/cursosApi';
import { getUsuarios } from '../api/usuariosApi';
import { getMatriculas, createMatricula } from '../api/matriculasApi';
import './CrudPage.css';

const NIVEIS = ['INICIANTE', 'INTERMEDIARIO', 'AVANCADO'];
const STATUS = ['ATIVO', 'INATIVO', 'PENDENTE'];

const emptyForm = {
  titulo: '',
  descricao: '',
  categoria: '',
  cargaHoraria: '',
  nivel: 'INICIANTE',
  educadorId: '',
  status: 'PENDENTE',
};

const nivelLabels = {
  INICIANTE: { label: '🟢 Iniciante', cls: 'badge-teal' },
  INTERMEDIARIO: { label: '🟡 Intermediário', cls: 'badge-warning' },
  AVANCADO: { label: '🔴 Avançado', cls: 'badge-danger' },
};

const statusLabels = {
  ATIVO: { label: '✅ Ativo', cls: 'badge-success' },
  INATIVO: { label: '⛔ Inativo', cls: 'badge-muted' },
  PENDENTE: { label: '⏳ Pendente', cls: 'badge-warning' },
};

const getLoggedUser = () => {
  const u = localStorage.getItem('user');
  if (!u) return null;
  try { return JSON.parse(u); } catch { return null; }
};

export default function Cursos() {
  const location = useLocation();
  const [cursos, setCursos] = useState([]);
  const [educadores, setEducadores] = useState([]);
  const [userMatriculas, setUserMatriculas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [filterNivel, setFilterNivel] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterNivel]);
  
  const loggedUser = getLoggedUser();
  const isAdmin = loggedUser?.tipo === 'ADMIN';
  const isEducador = loggedUser?.tipo === 'EDUCADOR';
  const isAprendiz = loggedUser?.tipo === 'APRENDIZ';
  const canManageCursos = isAdmin || isEducador;
  const showActionsColumn = canManageCursos || isAprendiz;

  const fetchData = async () => {
    try {
      setLoading(true);
      const [cursosRes, usuariosRes] = await Promise.all([getCursos(), getUsuarios()]);
      setCursos(cursosRes.data);
      setEducadores(usuariosRes.data.filter((u) => u.tipo === 'EDUCADOR'));
      
      const logged = getLoggedUser();
      if (logged && logged.tipo === 'APRENDIZ') {
        const matriculasRes = await getMatriculas();
        setUserMatriculas(matriculasRes.data.filter((m) => m.aprendizId === logged.id));
      }
      
      setError('');
    } catch {
      setError('Erro ao carregar dados. Verifique se a API está rodando.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q');
    if (q !== null) {
      setSearch(q);
    }
  }, [location.search]);

  const openCreate = () => {
    setEditTarget(null);
    let initialEducadorId = '';
    if (isEducador && loggedUser?.id) {
      initialEducadorId = loggedUser.id;
    } else {
      initialEducadorId = educadores[0]?.id || '';
    }
    setForm({ ...emptyForm, educadorId: initialEducadorId });
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditTarget(c);
    setForm({
      titulo: c.titulo,
      descricao: c.descricao || '',
      categoria: c.categoria || '',
      cargaHoraria: c.cargaHoraria || '',
      nivel: c.nivel || 'INICIANTE',
      educadorId: c.educadorId,
      status: c.status || 'ATIVO',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const payload = { ...form, cargaHoraria: form.cargaHoraria ? Number(form.cargaHoraria) : null, educadorId: Number(form.educadorId) };
    try {
      if (editTarget) {
        await updateCurso(editTarget.id, payload);
      } else {
        await createCurso(payload);
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao salvar curso.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteCurso(id);
      setDeleteConfirm(null);
      fetchData();
    } catch {
      alert('Erro ao remover curso.');
    }
  };

  const handleEnroll = async (cursoId) => {
    if (!loggedUser || !loggedUser.id) {
      alert('Você precisa estar logado para se matricular.');
      return;
    }
    try {
      setLoading(true);
      await createMatricula({
        aprendizId: loggedUser.id,
        cursoId: cursoId,
        status: 'PENDENTE'
      });
      alert('Matrícula solicitada com sucesso! Aguarde a aprovação do administrador.');
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao realizar matrícula.');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveCurso = async (cursoId) => {
    try {
      setLoading(true);
      const res = await getCursoById(cursoId);
      const cur = res.data;
      await updateCurso(cursoId, { ...cur, status: 'ATIVO' });
      alert('Curso aprovado com sucesso! ✅');
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao aprovar curso.');
    } finally {
      setLoading(false);
    }
  };

  const filtered = cursos.filter((c) => {
    const matchSearch = c.titulo.toLowerCase().includes(search.toLowerCase()) ||
      (c.categoria || '').toLowerCase().includes(search.toLowerCase());
    const matchNivel = !filterNivel || c.nivel === filterNivel;
    
    const canSeeNonActive = isAdmin || (isEducador && c.educadorId === loggedUser?.id);
    const matchStatus = canSeeNonActive || c.status === 'ATIVO';

    return matchSearch && matchNivel && matchStatus;
  });

  const itemsPerPage = 8;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filtered.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <div className="page-content">
      <div className="container">
        <div className="crud-header">
          <div>
            <h1 className="crud-title">📖 Cursos</h1>
            <p className="crud-subtitle">Gerencie os cursos disponíveis na plataforma</p>
          </div>
          {canManageCursos && (
            <Button variant="primary" onClick={openCreate} disabled={!isAdmin && !isEducador && educadores.length === 0}>
              + Novo Curso
            </Button>
          )}
        </div>

        {educadores.length === 0 && !loading && (
          <div className="crud-info">
            ℹ️ Cadastre pelo menos um <strong>Educador</strong> antes de criar cursos.
          </div>
        )}

        <div className="crud-filters">
          <input
            type="text"
            placeholder="🔍 Buscar por título ou categoria..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="filter-input"
          />
          <select value={filterNivel} onChange={(e) => setFilterNivel(e.target.value)} className="filter-select">
            <option value="">Todos os níveis</option>
            {NIVEIS.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>

        {error && <div className="crud-error">{error}</div>}

        {loading ? (
          <div className="crud-loading"><div className="spinner" /><p>Carregando cursos...</p></div>
        ) : filtered.length === 0 ? (
          <div className="crud-empty">
            <span className="crud-empty-icon">📖</span>
            <p>Nenhum curso encontrado.</p>
            {canManageCursos && (isAdmin || isEducador) && <Button variant="primary" onClick={openCreate}>Criar primeiro curso</Button>}
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="crud-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Título</th>
                  <th>Categoria</th>
                  <th>Nível</th>
                  <th>Carga Horária</th>
                  <th>Educador</th>
                  <th>Status</th>
                  {showActionsColumn && <th>Ações</th>}
                </tr>
              </thead>
              <tbody>
                {currentItems.map((c) => (
                  <tr key={c.id}>
                    <td className="td-id">#{c.id}</td>
                    <td className="td-name">
                      <Link to={`/cursos/${c.id}`} className="curso-link">{c.titulo}</Link>
                    </td>
                    <td className="td-muted">{c.categoria || '—'}</td>
                    <td>
                      <span className={`badge ${nivelLabels[c.nivel]?.cls || ''}`}>
                        {nivelLabels[c.nivel]?.label || c.nivel || '—'}
                      </span>
                    </td>
                    <td className="td-muted">{c.cargaHoraria ? `${c.cargaHoraria}h` : '—'}</td>
                    <td className="td-muted">{c.educadorNome}</td>
                    <td>
                      <span className={`badge ${statusLabels[c.status]?.cls || ''}`}>
                        {statusLabels[c.status]?.label || c.status}
                      </span>
                    </td>
                    {showActionsColumn && (
                    <td>
                      {canManageCursos && (
                        (isAdmin || (isEducador && c.educadorId === loggedUser?.id)) ? (
                          <div className="td-actions">
                            {isAdmin && c.status === 'PENDENTE' && (
                              <Button variant="primary" size="sm" onClick={() => handleApproveCurso(c.id)}>✔️ Aprovar</Button>
                            )}
                            <Button variant="secondary" size="sm" onClick={() => openEdit(c)}>✏️ Editar</Button>
                            <Button variant="danger" size="sm" onClick={() => setDeleteConfirm(c)}>🗑️ Remover</Button>
                          </div>
                        ) : (
                          <span className="td-muted" style={{ fontSize: '0.85rem' }}>Apenas leitura</span>
                        )
                      )}
                      
                      {isAprendiz && (() => {
                        const enrollment = userMatriculas.find((m) => m.cursoId === c.id);
                        if (enrollment) {
                          const statusMap = {
                            PENDENTE: { text: '⏳ Pendente', cls: 'badge-warning' },
                            ATIVA: { text: '✅ Matriculado', cls: 'badge-success' },
                            CONCLUIDA: { text: '🏆 Concluído', cls: 'badge-blue' },
                            CANCELADA: { text: '⛔ Cancelado', cls: 'badge-danger' },
                          };
                          const info = statusMap[enrollment.status] || { text: 'Matriculado', cls: 'badge-muted' };
                          return <span className={`badge ${info.cls}`}>{info.text}</span>;
                        }
                        
                        if (c.status !== 'ATIVO') {
                          return <span className="td-muted" style={{ fontSize: '0.85rem' }}>Indisponível</span>;
                        }
                        
                        return (
                          <Button variant="primary" size="sm" onClick={() => handleEnroll(c.id)}>
                            ✍️ Matricular-se
                          </Button>
                        );
                      })()}
                    </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="table-count">{filtered.length} curso(s) encontrado(s)</p>
            <Pagination
              currentPage={currentPage}
              totalItems={filtered.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
            />
          </div>
        )}

        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? '✏️ Editar Curso' : '+ Novo Curso'}>
          <form onSubmit={handleSubmit} className="crud-form">
            <div className="form-group">
              <label>Título *</label>
              <input value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} required placeholder="Ex: Introdução à Programação" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Categoria</label>
                <input value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} placeholder="Ex: Tecnologia" />
              </div>
              <div className="form-group">
                <label>Carga Horária (h)</label>
                <input type="number" min="1" value={form.cargaHoraria} onChange={(e) => setForm({ ...form, cargaHoraria: e.target.value })} placeholder="Ex: 40" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Nível</label>
                <select value={form.nivel} onChange={(e) => setForm({ ...form, nivel: e.target.value })}>
                  <option value="INICIANTE">🟢 Iniciante</option>
                  <option value="INTERMEDIARIO">🟡 Intermediário</option>
                  <option value="AVANCADO">🔴 Avançado</option>
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="ATIVO">✅ Ativo</option>
                  <option value="INATIVO">⛔ Inativo</option>
                  <option value="PENDENTE">⏳ Pendente</option>
                </select>
              </div>
            </div>
            {!isEducador ? (
              <div className="form-group">
                <label>Educador Responsável *</label>
                <select value={form.educadorId} onChange={(e) => setForm({ ...form, educadorId: e.target.value })} required>
                  <option value="">Selecione um educador</option>
                  {educadores.map((ed) => (
                    <option key={ed.id} value={ed.id}>{ed.nome}</option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="form-group">
                <label>Educador Responsável</label>
                <input type="text" value={loggedUser?.nome || ''} disabled style={{ opacity: 0.8 }} />
              </div>
            )}
            <div className="form-group">
              <label>Descrição</label>
              <textarea value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} placeholder="Descreva o curso..." rows={3} />
            </div>
            <div className="form-actions">
              <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancelar</Button>
              <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? 'Salvando...' : editTarget ? 'Salvar Alterações' : 'Criar Curso'}
              </Button>
            </div>
          </form>
        </Modal>

        <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="🗑️ Confirmar Remoção">
          <div className="delete-confirm">
            <p>Tem certeza que deseja remover o curso <strong>{deleteConfirm?.titulo}</strong>?</p>
            <p className="delete-warning">⚠️ Esta ação também afetará as matrículas vinculadas a este curso.</p>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setDeleteConfirm(null)}>Cancelar</Button>
              <Button variant="danger" onClick={() => handleDelete(deleteConfirm.id)}>Confirmar Remoção</Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
}
