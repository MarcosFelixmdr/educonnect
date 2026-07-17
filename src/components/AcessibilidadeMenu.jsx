import { useState, useEffect } from 'react';
import './AcessibilidadeMenu.css';

export default function AcessibilidadeMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [fontSize, setFontSize] = useState('normal'); 
  const [highContrast, setHighContrast] = useState(false);
  const [dyslexicFont, setDyslexicFont] = useState(false);

  useEffect(() => {
    const savedContrast = localStorage.getItem('access-contrast') === 'true';
    const savedFont = localStorage.getItem('access-font-size') || 'normal';
    const savedDyslexia = localStorage.getItem('access-dyslexia') === 'true';

    setHighContrast(savedContrast);
    setFontSize(savedFont);
    setDyslexicFont(savedDyslexia);

    applyContrast(savedContrast);
    applyFontSize(savedFont);
    applyDyslexia(savedDyslexia);
  }, []);

  const applyContrast = (value) => {
    if (value) {
      document.documentElement.classList.add('access-high-contrast');
    } else {
      document.documentElement.classList.remove('access-high-contrast');
    }
  };

  const applyFontSize = (size) => {
    document.documentElement.classList.remove('font-size-normal', 'font-size-large', 'font-size-xlarge');
    document.documentElement.classList.add(`font-size-${size}`);
  };

  const applyDyslexia = (value) => {
    if (value) {
      document.documentElement.classList.add('access-dyslexic');
    } else {
      document.documentElement.classList.remove('access-dyslexic');
    }
  };

  const toggleContrast = () => {
    const newValue = !highContrast;
    setHighContrast(newValue);
    localStorage.setItem('access-contrast', String(newValue));
    applyContrast(newValue);
  };

  const changeFontSize = (size) => {
    setFontSize(size);
    localStorage.setItem('access-font-size', size);
    applyFontSize(size);
  };

  const toggleDyslexia = () => {
    const newValue = !dyslexicFont;
    setDyslexicFont(newValue);
    localStorage.setItem('access-dyslexia', String(newValue));
    applyDyslexia(newValue);
  };

  const resetSettings = () => {
    setHighContrast(false);
    setFontSize('normal');
    setDyslexicFont(false);
    
    localStorage.setItem('access-contrast', 'false');
    localStorage.setItem('access-font-size', 'normal');
    localStorage.setItem('access-dyslexia', 'false');

    applyContrast(false);
    applyFontSize('normal');
    applyDyslexia(false);
  };

  return (
    <div className="access-widget-container">
      <button 
        className={`access-trigger-btn ${isOpen ? 'active' : ''}`} 
        onClick={() => setIsOpen(!isOpen)}
        title="Menu de Acessibilidade"
        aria-label="Menu de Acessibilidade"
      >
        ♿
      </button>

      {isOpen && (
        <div className="access-panel">
          <div className="access-panel-header">
            <h4>Acessibilidade</h4>
            <button className="access-close-btn" onClick={() => setIsOpen(false)}>×</button>
          </div>

          <div className="access-panel-body">
            <div className="access-option-group">
              <label>Tamanho da Fonte</label>
              <div className="access-btn-row">
                <button 
                  className={fontSize === 'normal' ? 'active' : ''} 
                  onClick={() => changeFontSize('normal')}
                  title="Fonte Normal"
                >
                  A
                </button>
                <button 
                  className={fontSize === 'large' ? 'active' : ''} 
                  onClick={() => changeFontSize('large')}
                  title="Fonte Grande"
                >
                  A+
                </button>
                <button 
                  className={fontSize === 'xlarge' ? 'active' : ''} 
                  onClick={() => changeFontSize('xlarge')}
                  title="Fonte Extra Grande"
                >
                  A++
                </button>
              </div>
            </div>

            <div className="access-option-group toggle-group">
              <label htmlFor="contrast-toggle">Alto Contraste</label>
              <button 
                id="contrast-toggle"
                className={`access-toggle-btn ${highContrast ? 'active' : ''}`}
                onClick={toggleContrast}
              >
                {highContrast ? 'Ativado' : 'Desativado'}
              </button>
            </div>

            <div className="access-option-group toggle-group">
              <label htmlFor="dyslexia-toggle">Fonte para Dislexia</label>
              <button 
                id="dyslexia-toggle"
                className={`access-toggle-btn ${dyslexicFont ? 'active' : ''}`}
                onClick={toggleDyslexia}
              >
                {dyslexicFont ? 'Ativado' : 'Desativado'}
              </button>
            </div>

            <button className="access-reset-btn" onClick={resetSettings}>
              Restaurar Padrões
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
