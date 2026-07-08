import { useState, useEffect, useCallback } from 'react';
import { getMatriculas } from '../api/matriculasApi';
import { getCursos } from '../api/cursosApi';

const POLLING_INTERVAL_MS = 30000;

export function useNotificacoes() {
  const [notificacoes, setNotificacoes] = useState([]);
  const [total, setTotal] = useState(0);

  const fetchNotificacoes = useCallback(async () => {
    const rawUser = localStorage.getItem('user');
    if (!rawUser) {
      setNotificacoes([]);
      setTotal(0);
      return;
    }

    let user;
    try { user = JSON.parse(rawUser); } catch { return; }

    const novas = [];

    try {
      if (user.tipo === 'EDUCADOR') {
        const [cRes, mRes] = await Promise.all([getCursos(), getMatriculas()]);
        const meusCursos = cRes.data.filter(c => c.educadorId === user.id);
        const meusCursoIds = meusCursos.map(c => c.id);
        const pendentes = mRes.data.filter(m => meusCursoIds.includes(m.cursoId) && m.status === 'PENDENTE');
        if (pendentes.length > 0) {
          novas.push({
            id: 'mat-pendentes',
            tipo: 'warning',
            icone: '🔔',
            titulo: 'Matrículas Pendentes',
            mensagem: `Você possui ${pendentes.length} solicitação(ões) de matrícula aguardando aprovação.`,
            link: null,
          });
        }
      } else if (user.tipo === 'APRENDIZ') {
        const mRes = await getMatriculas();
        const minhas = mRes.data.filter(m => m.aprendizId === user.id);
        const ativas = minhas.filter(m => m.status === 'ATIVA');
        if (ativas.length > 0) {
          novas.push({
            id: 'mats-ativas',
            tipo: 'success',
            icone: '✅',
            titulo: 'Matrículas Ativas',
            mensagem: `Você está matriculado em ${ativas.length} curso(s). Acesse e comece a aprender!`,
            link: '/cursos',
          });
        }
      } else if (user.tipo === 'ADMIN') {
        const cRes = await getCursos();
        const pendentes = cRes.data.filter(c => c.status === 'PENDENTE');
        if (pendentes.length > 0) {
          novas.push({
            id: 'cursos-pendentes',
            tipo: 'warning',
            icone: '📋',
            titulo: 'Cursos para Moderar',
            mensagem: `${pendentes.length} curso(s) aguardando aprovação de publicação.`,
            link: '/cursos',
          });
        }
      }
    } catch (err) {}

    setNotificacoes(novas);
    setTotal(novas.length);
  }, []);

  useEffect(() => {
    fetchNotificacoes();
    const timer = setInterval(fetchNotificacoes, POLLING_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [fetchNotificacoes]);

  const limpar = () => {
    setNotificacoes([]);
    setTotal(0);
  };

  return { notificacoes, total, limpar, atualizar: fetchNotificacoes };
}
