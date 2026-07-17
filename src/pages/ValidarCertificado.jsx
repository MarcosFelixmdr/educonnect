import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { validarCertificado } from '../api/matriculasApi';
import './ValidarCertificado.css';

export default function ValidarCertificado() {
  const { hash } = useParams();
  const [loading, setLoading] = useState(true);
  const [certificado, setCertificado] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function checkHash() {
      try {
        setLoading(true);
        const res = await validarCertificado(hash);
        setCertificado(res.data);
      } catch (err) {
        setError('Código de validação inválido ou certificado não encontrado.');
      } finally {
        setLoading(false);
      }
    }
    checkHash();
  }, [hash]);

  if (loading) {
    return (
      <div className="vc-container">
        <div className="vc-loading">
          <div className="spinner"></div>
          <p>Validando assinatura digital...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="vc-container">
      <div className="vc-card">
        {error ? (
          <div className="vc-error-view">
            <span className="vc-error-icon">❌</span>
            <h2>Validação Incorreta</h2>
            <p className="vc-error-desc">{error}</p>
            <p className="vc-error-advice">Certifique-se de que o link foi digitado ou escaneado corretamente.</p>
            <Link to="/" className="vc-back-btn">Voltar para Home</Link>
          </div>
        ) : (
          <div className="vc-success-view">
            <div className="vc-stamp-icon">🛡️</div>
            <div className="vc-success-badge">Validação Confirmada</div>
            <h2>Certificado Autêntico</h2>
            <p className="vc-desc-intro">Esta assinatura digital confirma que o aluno concluiu com êxito todas as aulas e avaliações exigidas.</p>
            
            <div className="vc-details-grid">
              <div className="vc-detail-item">
                <span className="vc-detail-label">Estudante</span>
                <span className="vc-detail-val">{certificado.aprendizNome}</span>
              </div>
              <div className="vc-detail-item">
                <span className="vc-detail-label">Curso Concluído</span>
                <span className="vc-detail-val">{certificado.cursoTitulo}</span>
              </div>
              <div className="vc-detail-item">
                <span className="vc-detail-label">Carga Horária</span>
                <span className="vc-detail-val">{certificado.cargaHoraria || 20} horas</span>
              </div>
              <div className="vc-detail-item">
                <span className="vc-detail-label">Data de Emissão</span>
                <span className="vc-detail-val">{new Date(certificado.dataInscricao).toLocaleDateString('pt-BR')}</span>
              </div>
              <div className="vc-detail-item full-width">
                <span className="vc-detail-label">Assinatura Digital de Autenticidade (Hash)</span>
                <code className="vc-hash-code">{certificado.certificadoHash}</code>
              </div>
            </div>

            <div className="vc-footer-note">
              <p>Plataforma EduConnect — Alinhada à ODS 4 da ONU (Educação de Qualidade). Gerado eletronicamente e auditável por chaves criptográficas.</p>
            </div>
            
            <Link to="/" className="vc-back-btn success">Ir para Plataforma</Link>
          </div>
        )}
      </div>
    </div>
  );
}
