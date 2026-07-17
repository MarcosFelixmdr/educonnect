import { useState, useEffect } from 'react';
import { getConquistasByUsuario, getUsuarioById } from '../api/usuariosApi';
import './ConquistaToast.css';

export async function verificarNovasConquistas(usuarioId) {
  if (!usuarioId) return;
  try {
    const res = await getConquistasByUsuario(usuarioId);
    const apiConquistas = res.data || [];
    const notifiedRaw = localStorage.getItem(`notified-conquistas-${usuarioId}`);
    const notifiedIds = notifiedRaw ? JSON.parse(notifiedRaw) : [];

    const newConquistas = apiConquistas.filter(c => !notifiedIds.includes(c.id));
    if (newConquistas.length > 0) {
      newConquistas.forEach(conquista => {
        const event = new CustomEvent('showConquistaToast', { detail: conquista });
        window.dispatchEvent(event);
        notifiedIds.push(conquista.id);
      });
      localStorage.setItem(`notified-conquistas-${usuarioId}`, JSON.stringify(notifiedIds));

      try {
        const userRes = await getUsuarioById(usuarioId);
        const stored = localStorage.getItem('user');
        if (stored) {
          const u = JSON.parse(stored);
          const fresh = { ...u, ...userRes.data };
          localStorage.setItem('user', JSON.stringify(fresh));
          window.dispatchEvent(new Event('authChange'));
        }
      } catch (err) {
        console.error("Erro ao atualizar o usuário local:", err);
      }
    }
  } catch (err) {
    console.error("Erro ao verificar novas conquistas:", err);
  }
}


export default function ConquistaToast() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handleShowToast = (e) => {
      const newToast = {
        id: Date.now() + Math.random(),
        ...e.detail
      };
      
      setToasts(prev => [...prev, newToast]);

      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== newToast.id));
      }, 5000);
    };

    window.addEventListener('showConquistaToast', handleShowToast);
    return () => {
      window.removeEventListener('showConquistaToast', handleShowToast);
    };
  }, []);

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div className="conquista-toast-container">
      {toasts.map(toast => (
        <div key={toast.id} className="conquista-toast-card">
          <div className="conquista-toast-glow"></div>
          <div className="conquista-toast-icon">{toast.icone}</div>
          <div className="conquista-toast-body">
            <span className="conquista-toast-badge">🏆 NOVA CONQUISTA!</span>
            <strong className="conquista-toast-title">{toast.titulo}</strong>
            <p className="conquista-toast-desc">{toast.descricao}</p>
          </div>
          <button className="conquista-toast-close" onClick={() => removeToast(toast.id)}>×</button>
        </div>
      ))}
    </div>
  );
}
