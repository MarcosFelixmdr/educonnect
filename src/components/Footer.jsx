import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <span className="footer-logo">🎓</span>
          <span className="footer-name">Edu<span>Connect</span></span>
        </div>

        <div className="footer-center">
          <p className="footer-ods">
            Alinhado à <strong>ODS 4</strong> — Educação de Qualidade
          </p>
          <p className="footer-subtitle">Conectando educadores e aprendizes adultos</p>
        </div>

        <div className="footer-un">
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/5/59/SDG_Icons-01-10_TW-04.jpg"
            alt="ODS 4 - Educação de Qualidade"
            className="footer-sdg-icon"
          />
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} EduConnect · Projeto acadêmico Recode Pro · ODS 4 ONU</p>
      </div>
    </footer>
  );
}
