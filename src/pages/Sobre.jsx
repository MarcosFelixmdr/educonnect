import './Sobre.css';

const problema = [
  {
    icon: '📊',
    title: 'Desigualdade no Acesso',
    desc: 'Milhões de adultos no Brasil não possuem acesso a cursos de qualificação profissional, perpetuando ciclos de desigualdade social e econômica.',
  },
  {
    icon: '🔗',
    title: 'Falta de Conexão',
    desc: 'Educadores qualificados e aprendizes adultos frequentemente não se encontram por falta de uma plataforma que conecte demanda e oferta educacional.',
  },
  {
    icon: '🚧',
    title: 'Barreiras Estruturais',
    desc: 'Custo elevado, localização geográfica e falta de informação impedem que adultos acessem oportunidades de desenvolvimento profissional e pessoal.',
  },
];

const metas = [
  { num: '4.3', title: 'Acesso à Educação Superior e Técnica', desc: 'Assegurar a igualdade de acesso para todos a uma educação técnica, profissional e superior de qualidade, incluindo universidade.' },
  { num: '4.4', title: 'Habilidades para o Mercado', desc: 'Aumentar substancialmente o número de jovens e adultos que tenham habilidades relevantes para emprego, trabalho decente e empreendedorismo.' },
  { num: '4.5', title: 'Eliminação de Disparidades', desc: 'Eliminar as disparidades de gênero na educação e garantir a igualdade de acesso a todos os níveis de educação e formação profissional para os mais vulneráveis.' },
  { num: '4.7', title: 'Educação Sustentável', desc: 'Garantir que todos os alunos adquiram conhecimentos e habilidades necessárias para promover o desenvolvimento sustentável.' },
];

const impactos = [
  { icon: '🎯', title: 'Qualificação Profissional', desc: 'Conectar adultos a cursos que aumentam sua empregabilidade e renda.' },
  { icon: '🌐', title: 'Democratização do Acesso', desc: 'Facilitar o acesso a educação de qualidade independente da localização.' },
  { icon: '🤝', title: 'Rede de Educadores', desc: 'Criar uma comunidade de educadores comprometidos com educação inclusiva.' },
  { icon: '📈', title: 'Mobilidade Social', desc: 'Promover a ascensão social através do conhecimento e capacitação.' },
];

export default function Sobre() {
  return (
    <div className="sobre-page">
      {/* Hero */}
      <section className="sobre-hero">
        <div className="sobre-hero-orb sobre-orb-1" />
        <div className="sobre-hero-orb sobre-orb-2" />
        <div className="sobre-hero-content">
          <span className="sobre-badge">📄 Sobre o Projeto</span>
          <h1 className="sobre-hero-title">
            EduConnect
            <span className="sobre-hero-accent">   Educação de Qualidade para Todos</span>
          </h1>
          <p className="sobre-hero-desc">
            Uma plataforma que conecta <strong>educadores</strong> e <strong>aprendizes adultos</strong>,
            democratizando o acesso à qualificação profissional alinhada à{' '}
            <strong>ODS 4 da ONU</strong>.
          </p>
        </div>
      </section>

      {/* Problema */}
      <section className="sobre-section">
        <div className="container">
          <div className="sobre-section-header">
            <span className="sobre-label">O Problema</span>
            <h2 className="sobre-section-title">Por que o EduConnect existe?</h2>
            <p className="sobre-section-desc">
              No Brasil, mais de 70 milhões de adultos não possuem ensino médio completo.
              A falta de acesso a educação continuada agrava a desigualdade social.
            </p>
          </div>
          <div className="sobre-grid sobre-grid-3">
            {problema.map((p) => (
              <div key={p.title} className="sobre-card">
                <span className="sobre-card-icon">{p.icon}</span>
                <h3 className="sobre-card-title">{p.title}</h3>
                <p className="sobre-card-desc">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ODS 4 */}
      <section className="sobre-section sobre-section-alt">
        <div className="container">
          <div className="sobre-ods-header">
            <div className="sobre-ods-img-wrapper">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/5/59/SDG_Icons-01-10_TW-04.jpg"
                alt="ODS 4 - Educação de Qualidade"
                className="sobre-ods-img"
              />
            </div>
            <div>
              <span className="sobre-label">ODS 4 — Educação de Qualidade</span>
              <h2 className="sobre-section-title">
                Garantir educação inclusiva, equitativa e de qualidade
              </h2>
              <p className="sobre-section-desc">
                Promover oportunidades de aprendizagem ao longo da vida para todos.
                O EduConnect atua diretamente nas seguintes metas:
              </p>
            </div>
          </div>
          <div className="sobre-metas-grid">
            {metas.map((m) => (
              <div key={m.num} className="sobre-meta-card">
                <div className="sobre-meta-num">Meta {m.num}</div>
                <h3 className="sobre-meta-title">{m.title}</h3>
                <p className="sobre-meta-desc">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Público-Alvo */}
      <section className="sobre-section">
        <div className="container">
          <div className="sobre-section-header">
            <span className="sobre-label">Público-Alvo</span>
            <h2 className="sobre-section-title">Para quem é o EduConnect?</h2>
          </div>
          <div className="sobre-publico-grid">
            <div className="sobre-publico-card">
              <div className="sobre-publico-icon">👨‍🏫</div>
              <h3 className="sobre-publico-title">Educadores</h3>
              <p className="sobre-publico-desc">
                Profissionais com conhecimento em diversas áreas que desejam compartilhar
                saberes e contribuir com a formação de adultos. Professores, instrutores,
                mentores e especialistas acima de 18 anos.
              </p>
              <ul className="sobre-publico-list">
                <li>Cadastro de perfil profissional</li>
                <li>Criação e gestão de cursos</li>
                <li>Acompanhamento de matrículas</li>
              </ul>
            </div>
            <div className="sobre-publico-card">
              <div className="sobre-publico-icon">👨‍🎓</div>
              <h3 className="sobre-publico-title">Aprendizes Adultos</h3>
              <p className="sobre-publico-desc">
                Adultos (18+) que buscam qualificação profissional, atualização de
                conhecimentos ou desenvolvimento pessoal. Pessoas em transição de carreira,
                desempregados ou em busca de novas habilidades.
              </p>
              <ul className="sobre-publico-list">
                <li>Acesso a cursos de qualificação</li>
                <li>Matrícula em cursos disponíveis</li>
                <li>Acompanhamento do progresso</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Impacto Esperado */}
      <section className="sobre-section sobre-section-alt">
        <div className="container">
          <div className="sobre-section-header">
            <span className="sobre-label">Impacto Esperado</span>
            <h2 className="sobre-section-title">Qual mudança o EduConnect promove?</h2>
            <p className="sobre-section-desc">
              O EduConnect visa gerar impacto social e profissional conectando
              quem quer ensinar com quem precisa aprender.
            </p>
          </div>
          <div className="sobre-grid sobre-grid-4">
            {impactos.map((i) => (
              <div key={i.title} className="sobre-impacto-card">
                <span className="sobre-impacto-icon">{i.icon}</span>
                <h3 className="sobre-impacto-title">{i.title}</h3>
                <p className="sobre-impacto-desc">{i.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tecnologias */}
      <section className="sobre-section">
        <div className="container">
          <div className="sobre-section-header">
            <span className="sobre-label">Stack Tecnológico</span>
            <h2 className="sobre-section-title">Como foi construído?</h2>
          </div>
          <div className="sobre-tech-grid">
            <div className="sobre-tech-card">
              <span className="sobre-tech-icon">🗄️</span>
              <h3 className="sobre-tech-title">MySQL</h3>
              <p className="sobre-tech-desc">Banco de dados relacional com 3 tabelas: Usuários, Cursos e Matrículas</p>
            </div>
            <div className="sobre-tech-card">
              <span className="sobre-tech-icon">☕</span>
              <h3 className="sobre-tech-title">Java / Spring Boot</h3>
              <p className="sobre-tech-desc">API REST com 3 CRUDs completos, validação, DTOs e tratamento de erros</p>
            </div>
            <div className="sobre-tech-card">
              <span className="sobre-tech-icon">⚛️</span>
              <h3 className="sobre-tech-title">React.js</h3>
              <p className="sobre-tech-desc">Frontend componentizado com Vite, React Router e integração via Axios</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
