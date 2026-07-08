import { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import Button from '../components/Button';
import Pagination from '../components/Pagination';
import { getUsuarios, createUsuario, updateUsuario, deleteUsuario } from '../api/usuariosApi';
import './CrudPage.css';

const TIPOS = ['EDUCADOR', 'APRENDIZ'];

const emptyForm = {
  nome: '',
  email: '',
  tipo: 'APRENDIZ',
  bio: '',
  areaAtuacao: '',
};

const tipoLabels = {
  EDUCADOR: { label: '👨‍🏫 Educador', cls: 'badge-blue' },
  APRENDIZ: { label: '👨‍🎓 Aprendiz', cls: 'badge-teal' },
};

const getLoggedUser = () => {
  const u = localStorage.getItem('user');
  if (!u) return null;
  try { return JSON.parse(u); } catch { return null; }
};

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [filterTipo, setFilterTipo] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterTipo]);
  const loggedUser = getLoggedUser();
  const isAdmin = loggedUser?.tipo === 'ADMIN';

  const fetchUsuarios = async () => {
    try {
      setLoading(true);
      const res = await getUsuarios();
      setUsuarios(res.data);
      setError('');
    } catch {
      setError('Erro ao carregar usuários. Verifique se a API está rodando.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsuarios(); }, []);

  const openCreate = () => {
    setEditTarget(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (u) => {
    setEditTarget(u);
    setForm({ nome: u.nome, email: u.email, tipo: u.tipo, bio: u.bio || '', areaAtuacao: u.areaAtuacao || '' });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editTarget) {
        await updateUsuario(editTarget.id, form);
      } else {
        await createUsuario(form);
      }
      setModalOpen(false);
      fetchUsuarios();
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao salvar usuário.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteUsuario(id);
      setDeleteConfirm(null);
      fetchUsuarios();
    } catch {
      alert('Erro ao remover usuário.');
    }
  };

  const filtered = usuarios.filter((u) => {
    const matchSearch = u.nome.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchTipo = !filterTipo || u.tipo === filterTipo;
    return matchSearch && matchTipo;
  });

  const itemsPerPage = 8;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filtered.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <div className="page-content">
      <div className="container">
        {}
        <div className="crud-header">
          <div>
            <h1 className="crud-title">👤 Usuários</h1>
            <p className="crud-subtitle">Gerencie educadores e aprendizes cadastrados na plataforma</p>
          </div>
          {isAdmin && <Button variant="primary" onClick={openCreate}>+ Novo Usuário</Button>}
        </div>

        {}
        <div className="crud-filters">
          <input
            type="text"
            placeholder="🔍 Buscar por nome ou email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="filter-input"
          />
          <select value={filterTipo} onChange={(e) => setFilterTipo(e.target.value)} className="filter-select">
            <option value="">Todos os tipos</option>
            {TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        {}
        {error && <div className="crud-error">{error}</div>}

        {}
        {loading ? (
          <div className="crud-loading">
            <div className="spinner" />
            <p>Carregando usuários...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="crud-empty">
            <span className="crud-empty-icon">👤</span>
            <p>Nenhum usuário encontrado.</p>
            {isAdmin && <Button variant="primary" onClick={openCreate}>Cadastrar primeiro usuário</Button>}
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="crud-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome</th>
                  <th>Email</th>
                  <th>Tipo</th>
                  <th>Área de Atuação</th>
                  {isAdmin && <th>Ações</th>}
                </tr>
              </thead>
              <tbody>
                {currentItems.map((u) => (
                  <tr key={u.id}>
                    <td className="td-id">#{u.id}</td>
                    <td className="td-name">{u.nome}</td>
                    <td className="td-email">
                      {(isAdmin || u.id === loggedUser?.id) ? u.email : '••••••••@••••.•••'}
                    </td>
                    <td>
                      <span className={`badge ${tipoLabels[u.tipo]?.cls}`}>
                        {tipoLabels[u.tipo]?.label || u.tipo}
                      </span>
                    </td>
                    <td className="td-muted">{u.areaAtuacao || '—'}</td>
                    {isAdmin && (
                    <td>
                      <div className="td-actions">
                        <Button variant="secondary" size="sm" onClick={() => openEdit(u)}>✏️ Editar</Button>
                        <Button variant="danger" size="sm" onClick={() => setDeleteConfirm(u)}>🗑️ Remover</Button>
                      </div>
                    </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="table-count">{filtered.length} usuário(s) encontrado(s)</p>
            <Pagination
              currentPage={currentPage}
              totalItems={filtered.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
            />
          </div>
        )}

        {}
        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? '✏️ Editar Usuário' : '+ Novo Usuário'}>
          <form onSubmit={handleSubmit} className="crud-form">
            <div className="form-group">
              <label>Nome *</label>
              <input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} required placeholder="Nome completo" />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required placeholder="email@exemplo.com" />
            </div>
            <div className="form-group">
              <label>Senha {editTarget ? '(deixe em branco para não alterar)' : '*'}</label>
              <input type="password" value={form.senha || ''} onChange={(e) => setForm({ ...form, senha: e.target.value })} required={!editTarget} placeholder="Senha de acesso" />
            </div>
            <div className="form-group">
              <label>Tipo *</label>
              <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })} required>
                <option value="APRENDIZ">👨‍🎓 Aprendiz</option>
                <option value="EDUCADOR">👨‍🏫 Educador</option>
              </select>
            </div>
            <div className="form-group">
              <label>Área de Atuação</label>
              <input value={form.areaAtuacao} onChange={(e) => setForm({ ...form, areaAtuacao: e.target.value })} placeholder="Ex: Tecnologia, Saúde, Educação..." />
            </div>
            <div className="form-group">
              <label>Bio</label>
              <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Breve descrição sobre o usuário..." rows={3} />
            </div>
            <div className="form-actions">
              <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancelar</Button>
              <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? 'Salvando...' : editTarget ? 'Salvar Alterações' : 'Cadastrar'}
              </Button>
            </div>
          </form>
        </Modal>

        {}
        <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="🗑️ Confirmar Remoção">
          <div className="delete-confirm">
            <p>Tem certeza que deseja remover o usuário <strong>{deleteConfirm?.nome}</strong>?</p>
            <p className="delete-warning">⚠️ Esta ação não pode ser desfeita e pode afetar matrículas vinculadas.</p>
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
