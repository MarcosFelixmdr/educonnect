import { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import Button from '../components/Button';
import Pagination from '../components/Pagination';
import { getMatriculas, createMatricula, updateMatricula, deleteMatricula } from '../api/matriculasApi';
import { getUsuarios } from '../api/usuariosApi';
import { getCursos } from '../api/cursosApi';
import './CrudPage.css';

const emptyForm = {
  aprendizId: '',
  cursoId: '',
  status: 'PENDENTE',
};

const statusLabels = {
  PENDENTE: { label: '⏳ Pendente', cls: 'badge-warning' },
  ATIVA: { label: '✅ Ativa', cls: 'badge-success' },
  CONCLUIDA: { label: '🏆 Concluída', cls: 'badge-blue' },
  CANCELADA: { label: '⛔ Cancelada', cls: 'badge-danger' },
};

const getIsAdmin = () => {
  const u = localStorage.getItem('user');
  if (!u) return false;
  try { return JSON.parse(u).tipo === 'ADMIN'; } catch { return false; }
};

export default function Matriculas() {
  const [matriculas, setMatriculas] = useState([]);
  const [aprendizes, setAprendizes] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterStatus]);
  const isAdmin = getIsAdmin();

  const fetchData = async () => {
    try {
      setLoading(true);
      const [matriculasRes, usuariosRes, cursosRes] = await Promise.all([
        getMatriculas(), getUsuarios(), getCursos()
      ]);
      setMatriculas(matriculasRes.data);
      setAprendizes(usuariosRes.data.filter((u) => u.tipo === 'APRENDIZ'));
      setCursos(cursosRes.data.filter((c) => c.status === 'ATIVO'));
      setError('');
    } catch {
      setError('Erro ao carregar dados. Verifique se a API está rodando.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => {
    setEditTarget(null);
    setForm({ ...emptyForm, aprendizId: aprendizes[0]?.id || '', cursoId: cursos[0]?.id || '' });
    setModalOpen(true);
  };

  const openEdit = (m) => {
    setEditTarget(m);
    setForm({ aprendizId: m.aprendizId, cursoId: m.cursoId, status: m.status });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const payload = { ...form, aprendizId: Number(form.aprendizId), cursoId: Number(form.cursoId) };
    try {
      if (editTarget) {
        await updateMatricula(editTarget.id, payload);
      } else {
        await createMatricula(payload);
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao salvar matrícula.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteMatricula(id);
      setDeleteConfirm(null);
      fetchData();
    } catch {
      alert('Erro ao remover matrícula.');
    }
  };

  const filtered = matriculas.filter((m) => {
    const matchSearch =
      (m.aprendizNome || '').toLowerCase().includes(search.toLowerCase()) ||
      (m.cursoTitulo || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || m.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const itemsPerPage = 8;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filtered.slice(indexOfFirstItem, indexOfLastItem);

  const canCreate = aprendizes.length > 0 && cursos.length > 0;

  return (
    <div className="page-content">
      <div className="container">
        <div className="crud-header">
          <div>
            <h1 className="crud-title">📋 Matrículas</h1>
            <p className="crud-subtitle">Conecte aprendizes aos cursos e acompanhe o status das inscrições</p>
          </div>
          {isAdmin && (
            <Button variant="primary" onClick={openCreate} disabled={!canCreate}>
              + Nova Matrícula
            </Button>
          )}
        </div>

        {!canCreate && !loading && (
          <div className="crud-info">
            ℹ️ Você precisa ter pelo menos um <strong>Aprendiz</strong> e um <strong>Curso ativo</strong> para criar matrículas.
          </div>
        )}

        <div className="crud-filters">
          <input
            type="text"
            placeholder="🔍 Buscar por aprendiz ou curso..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="filter-input"
          />
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="filter-select">
            <option value="">Todos os status</option>
            {Object.keys(statusLabels).map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {error && <div className="crud-error">{error}</div>}

        {loading ? (
          <div className="crud-loading"><div className="spinner" /><p>Carregando matrículas...</p></div>
        ) : filtered.length === 0 ? (
          <div className="crud-empty">
            <span className="crud-empty-icon">📋</span>
            <p>Nenhuma matrícula encontrada.</p>
            {isAdmin && canCreate && <Button variant="primary" onClick={openCreate}>Criar primeira matrícula</Button>}
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="crud-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Aprendiz</th>
                  <th>Curso</th>
                  <th>Data de Inscrição</th>
                  <th>Status</th>
                  {isAdmin && <th>Ações</th>}
                </tr>
              </thead>
              <tbody>
                {currentItems.map((m) => (
                  <tr key={m.id}>
                    <td className="td-id">#{m.id}</td>
                    <td className="td-name">{m.aprendizNome}</td>
                    <td className="td-muted">{m.cursoTitulo}</td>
                    <td className="td-muted">
                      {m.dataInscricao ? new Date(m.dataInscricao).toLocaleDateString('pt-BR') : '—'}
                    </td>
                    <td>
                      <span className={`badge ${statusLabels[m.status]?.cls || ''}`}>
                        {statusLabels[m.status]?.label || m.status}
                      </span>
                    </td>
                    {isAdmin && (
                    <td>
                      <div className="td-actions">
                        <Button variant="secondary" size="sm" onClick={() => openEdit(m)}>✏️ Editar</Button>
                        <Button variant="danger" size="sm" onClick={() => setDeleteConfirm(m)}>🗑️ Remover</Button>
                      </div>
                    </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="table-count">{filtered.length} matrícula(s) encontrada(s)</p>
            <Pagination
              currentPage={currentPage}
              totalItems={filtered.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
            />
          </div>
        )}

        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? '✏️ Editar Matrícula' : '+ Nova Matrícula'}>
          <form onSubmit={handleSubmit} className="crud-form">
            {!editTarget && (
              <>
                <div className="form-group">
                  <label>Aprendiz *</label>
                  <select value={form.aprendizId} onChange={(e) => setForm({ ...form, aprendizId: e.target.value })} required>
                    <option value="">Selecione um aprendiz</option>
                    {aprendizes.map((a) => (
                      <option key={a.id} value={a.id}>{a.nome}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Curso *</label>
                  <select value={form.cursoId} onChange={(e) => setForm({ ...form, cursoId: e.target.value })} required>
                    <option value="">Selecione um curso</option>
                    {cursos.map((c) => (
                      <option key={c.id} value={c.id}>{c.titulo}</option>
                    ))}
                  </select>
                </div>
              </>
            )}
            <div className="form-group">
              <label>Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="PENDENTE">⏳ Pendente</option>
                <option value="ATIVA">✅ Ativa</option>
                <option value="CONCLUIDA">🏆 Concluída</option>
                <option value="CANCELADA">⛔ Cancelada</option>
              </select>
            </div>
            {editTarget && (
              <div className="edit-info">
                <p>📌 <strong>Aprendiz:</strong> {editTarget.aprendizNome}</p>
                <p>📖 <strong>Curso:</strong> {editTarget.cursoTitulo}</p>
              </div>
            )}
            <div className="form-actions">
              <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancelar</Button>
              <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? 'Salvando...' : editTarget ? 'Atualizar Status' : 'Criar Matrícula'}
              </Button>
            </div>
          </form>
        </Modal>

        <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="🗑️ Confirmar Remoção">
          <div className="delete-confirm">
            <p>Tem certeza que deseja remover a matrícula de <strong>{deleteConfirm?.aprendizNome}</strong> no curso <strong>{deleteConfirm?.cursoTitulo}</strong>?</p>
            <p className="delete-warning">⚠️ Esta ação não pode ser desfeita.</p>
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
